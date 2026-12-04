package com.makanlaah.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.makanlaah.config.GooglePlacesProperties;
import com.makanlaah.exception.ApiException;
import com.makanlaah.exception.PlaceProviderException;
import com.makanlaah.exception.ProviderRateLimitedException;
import com.makanlaah.exception.ProviderNotConfiguredException;
import com.makanlaah.exception.ResourceNotFoundException;
import java.util.List;
import org.springframework.http.ResponseEntity;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

/**
 * Google Places API (New) client.
 *
 * <p>Only curated fields are requested through the field mask and only curated
 * values leave this class. Raw Google payloads are never passed to controllers.
 * The API key travels in the {@code X-Goog-Api-Key} header and is never logged
 * or returned.</p>
 */
@Component
public class GooglePlacesClient implements PlaceProvider {

	private static final Logger log = LoggerFactory.getLogger(GooglePlacesClient.class);
	private static final Pattern ERROR_STATUS = Pattern.compile("\"status\"\\s*:\\s*\"([^\"]+)\"");
	private static final Pattern ERROR_MESSAGE = Pattern.compile("\"message\"\\s*:\\s*\"([^\"]+)\"");
	private static final Pattern ERROR_REASON = Pattern.compile("\"reason\"\\s*:\\s*\"([^\"]+)\"");

		private static final String NEARBY_FIELD_MASK = String.join(",",
			"places.id",
			"places.displayName",
			"places.formattedAddress",
			"places.location",
			"places.primaryType",
			"places.types",
			"places.rating",
			"places.userRatingCount",
			"places.priceLevel",
			"places.photos",
			"places.currentOpeningHours.openNow",
			"places.regularOpeningHours.openNow");

		private static final String DETAILS_FIELD_MASK = String.join(",",
			"id",
			"displayName",
			"formattedAddress",
			"location",
			"primaryType",
			"types",
			"rating",
			"userRatingCount",
			"priceLevel",
			"photos",
			"currentOpeningHours.openNow",
		"regularOpeningHours.openNow",
		"regularOpeningHours.weekdayDescriptions",
		"nationalPhoneNumber",
		"websiteUri",
		"googleMapsUri");

	/** Place IDs are opaque, but must be safe to place in a URL path. */
	private static final Pattern PLACE_ID_PATTERN = Pattern.compile("[A-Za-z0-9_.-]{1,300}");

	/**
	 * Photo resource names look like {@code places/PLACE_ID/photos/PHOTO_REF}.
	 * Validated before the name is used in the media proxy path.
	 */
	private static final Pattern PHOTO_NAME_PATTERN =
		Pattern.compile("places/[A-Za-z0-9_.-]{1,300}/photos/[A-Za-z0-9_.-]{1,500}");

	private final RestClient restClient;
	private final String apiKey;
	private final int maxResults;
	private final String languageCode;
	private final String regionCode;

	public GooglePlacesClient(@Qualifier("googlePlacesRestClient") RestClient restClient,
			GooglePlacesProperties properties) {
		this.restClient = restClient;
		this.apiKey = properties.apiKey();
		this.maxResults = properties.maxResults();
		this.languageCode = properties.languageCode();
		this.regionCode = properties.regionCode();
	}

	@Override
	public List<PlaceCandidate> searchNearby(double latitude, double longitude, int radiusMeters,
			Set<String> includedTypes) {

		requireApiKey();

		NearbyRequest body = new NearbyRequest(
			includedTypes.stream().sorted().toList(),
			this.maxResults,
			"DISTANCE",
			new LocationRestriction(new Circle(
				new Center(latitude, longitude), radiusMeters)),
			this.languageCode,
			this.regionCode);

		try {
			NearbyResponse response = this.restClient.post()
				.uri("/v1/places:searchNearby")
				.header("X-Goog-Api-Key", this.apiKey)
				.header("X-Goog-FieldMask", NEARBY_FIELD_MASK)
				.contentType(MediaType.APPLICATION_JSON)
				.body(body)
				.retrieve()
				.body(NearbyResponse.class);

			if (response == null || response.places() == null) {
				return List.of();
			}

			return response.places().stream()
				.map(GooglePlacesClient::toCandidate)
				.filter(Objects::nonNull)
				.toList();
		}
		catch (RestClientResponseException exception) {
			throw providerFailure(exception);
		}
		catch (ResourceAccessException exception) {
			log.warn("Places provider could not be reached: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
		catch (RestClientException exception) {
			log.warn("Places provider call failed: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
	}

	/**
	 * Streams one place photo from Google. The API key is used server-side only;
	 * the bytes are passed straight through to the browser and never stored.
	 *
	 * @param photoName a Places API photo resource name such as
	 *     {@code places/PLACE_ID/photos/PHOTO_REF}
	 * @param maxWidthPx requested width, clamped to 50-4800 by the API
	 */
	@Override
	public ResponseEntity<byte[]> photoMedia(String photoName, int maxWidthPx) {
		requireApiKey();

		// Photo names are opaque resource names; validate so nothing else can be
		// smuggled through the proxy path.
		if (photoName == null || !PHOTO_NAME_PATTERN.matcher(photoName.trim()).matches()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "photo name is not valid.");
		}

		try {
			// photoName is validated by PHOTO_NAME_PATTERN, so it is safe to embed
			// directly; a path variable would percent-encode its slashes.
			return this.restClient.get()
				.uri("/v1/" + photoName.trim() + "/media?maxWidthPx=" + maxWidthPx)
				.header("X-Goog-Api-Key", this.apiKey)
				.accept(MediaType.IMAGE_JPEG)
				.retrieve()
				.toEntity(byte[].class);
		}
		catch (RestClientResponseException exception) {
			log.warn("Places photo media returned HTTP {}{}", exception.getStatusCode().value(),
					providerReason(exception));
			if (exception.getStatusCode().value() == HttpStatus.NOT_FOUND.value()) {
				throw new ResourceNotFoundException("Photo not found.");
			}
			throw providerFailure(exception);
		}
		catch (ResourceAccessException exception) {
			log.warn("Places photo media could not be reached: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
		catch (RestClientException exception) {
			log.warn("Places photo media call failed: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
	}

	@Override
	public PlaceDetail placeDetails(String placeId) {
		requireApiKey();

		String id = placeId == null ? "" : placeId.trim();
		if (!PLACE_ID_PATTERN.matcher(id).matches()) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "placeId is not valid.");
		}

		try {
			GooglePlace place = this.restClient.get()
				.uri("/v1/places/{placeId}", id)
				.header("X-Goog-Api-Key", this.apiKey)
				.header("X-Goog-FieldMask", DETAILS_FIELD_MASK)
				.accept(MediaType.APPLICATION_JSON)
				.retrieve()
				.body(GooglePlace.class);

			if (place == null) {
				throw new ResourceNotFoundException("Place not found.");
			}

			PlaceDetail detail = toDetail(place);
			if (detail == null) {
				throw new ResourceNotFoundException("Place not found.");
			}
			return detail;
		}
		catch (RestClientResponseException exception) {
			if (exception.getStatusCode().value() == HttpStatus.NOT_FOUND.value()) {
				throw new ResourceNotFoundException("Place not found.");
			}
			throw providerFailure(exception);
		}
		catch (ResourceAccessException exception) {
			log.warn("Places provider could not be reached: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
		catch (RestClientException exception) {
			log.warn("Places provider call failed: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
	}

	private void requireApiKey() {
		if (this.apiKey == null || this.apiKey.isBlank()) {
			throw new ProviderNotConfiguredException();
		}
	}

	private static ApiException providerFailure(RestClientResponseException exception) {
		// Log the status and Google's error reason, never the key or request headers.
		// The reason is what distinguishes a bad restriction from a disabled API.
		log.warn("Places provider returned HTTP {}{}", exception.getStatusCode().value(),
				providerReason(exception));
		if (exception.getStatusCode().value() == HttpStatus.TOO_MANY_REQUESTS.value()) {
			return new ProviderRateLimitedException();
		}
		return new PlaceProviderException();
	}

	private static String providerReason(RestClientResponseException exception) {
		try {
			String body = exception.getResponseBodyAsString();
			String status = firstGroup(ERROR_STATUS, body);
			String message = firstGroup(ERROR_MESSAGE, body);
			String reasons = allGroups(ERROR_REASON, body);
			if (status.isEmpty() && message.isEmpty() && reasons.isEmpty()) {
				return "";
			}
			String reason = (status + ": " + message + (reasons.isEmpty() ? "" : " [" + reasons + "]"))
				.replaceAll("\\s+", " ").trim();
			return " (" + (reason.length() > 300 ? reason.substring(0, 300) : reason) + ")";
		}
		catch (Exception ignored) {
			return "";
		}
	}

	private static String firstGroup(Pattern pattern, String text) {
		Matcher matcher = pattern.matcher(text == null ? "" : text);
		return matcher.find() ? matcher.group(1).trim() : "";
	}

	private static String allGroups(Pattern pattern, String text) {
		Matcher matcher = pattern.matcher(text == null ? "" : text);
		java.util.Set<String> values = new java.util.LinkedHashSet<>();
		while (matcher.find()) {
			values.add(matcher.group(1).trim());
		}
		return String.join(",", values);
	}

	private static PlaceCandidate toCandidate(GooglePlace place) {
		String placeId = placeId(place);
		String name = displayName(place);
		if (placeId == null || name == null) {
			return null;
		}

		return new PlaceCandidate(
			placeId,
			name,
			trimToNull(place.formattedAddress()),
			trimToNull(place.primaryType()),
			types(place),
			latitude(place),
			longitude(place),
			place.rating(),
			place.userRatingCount(),
			priceLevel(place.priceLevel()),
			openNow(place),
			photo(place));
	}

	private static PlaceDetail toDetail(GooglePlace place) {
		String placeId = placeId(place);
		String name = displayName(place);
		if (placeId == null || name == null) {
			return null;
		}

		List<String> openingHours = place.regularOpeningHours() == null
			|| place.regularOpeningHours().weekdayDescriptions() == null
				? null
				: place.regularOpeningHours().weekdayDescriptions().stream()
					.map(GooglePlacesClient::trimToNull)
					.filter(Objects::nonNull)
					.toList();

		return new PlaceDetail(
			placeId,
			name,
			trimToNull(place.formattedAddress()),
			trimToNull(place.primaryType()),
			types(place),
			latitude(place),
			longitude(place),
			place.rating(),
			place.userRatingCount(),
			priceLevel(place.priceLevel()),
			openNow(place),
			trimToNull(place.nationalPhoneNumber()),
			trimToNull(place.websiteUri()),
			trimToNull(place.googleMapsUri()),
			openingHours == null || openingHours.isEmpty() ? null : openingHours,
			photo(place));
	}

	/**
	 * The first photo Google returned, with the attributions Google requires.
	 * Only the photo resource name is kept; the media URL is built per request
	 * because Google forbids caching photo names long-term.
	 */
	private static PlacePhoto photo(GooglePlace place) {
		if (place.photos() == null || place.photos().isEmpty()) {
			return null;
		}
		for (GooglePhoto candidate : place.photos()) {
			String name = trimToNull(candidate.name());
			if (name == null || !PHOTO_NAME_PATTERN.matcher(name).matches()) {
				continue;
			}
			return new PlacePhoto(name, attributions(candidate.authorAttributions()));
		}
		return null;
	}

	private static List<PhotoAttribution> attributions(List<GoogleAttribution> values) {
		if (values == null || values.isEmpty()) {
			return List.of();
		}
		return values.stream()
			.map(value -> new PhotoAttribution(
				trimToNull(value.authorName()),
				trimToNull(value.authorUrl()),
				trimToNull(value.photoUri())))
			.filter(attribution -> attribution.authorName() != null
				|| attribution.authorUrl() != null
				|| attribution.photoUri() != null)
			.toList();
	}

	private static String placeId(GooglePlace place) {
		String id = trimToNull(place.id());
		if (id != null) {
			return id;
		}
		String resourceName = trimToNull(place.name());
		if (resourceName != null && resourceName.startsWith("places/")) {
			return trimToNull(resourceName.substring("places/".length()));
		}
		return null;
	}

	private static String displayName(GooglePlace place) {
		return place.displayName() == null ? null : trimToNull(place.displayName().text());
	}

	/** All provider types, used for transparent cuisine matching. */
	private static List<String> types(GooglePlace place) {
		if (place.types() == null) {
			return null;
		}
		List<String> types = place.types().stream()
			.map(GooglePlacesClient::trimToNull)
			.filter(Objects::nonNull)
			.toList();
		return types.isEmpty() ? null : types;
	}

	private static Double latitude(GooglePlace place) {
		return place.location() == null ? null : place.location().latitude();
	}

	private static Double longitude(GooglePlace place) {
		return place.location() == null ? null : place.location().longitude();
	}

	private static Boolean openNow(GooglePlace place) {
		Boolean current = place.currentOpeningHours() == null
			? null
			: place.currentOpeningHours().openNow();
		if (current != null) {
			return current;
		}
		return place.regularOpeningHours() == null ? null : place.regularOpeningHours().openNow();
	}

	/**
	 * Google reports price levels as enums. MAKAN LAAH stores the 1-4 numeric
	 * level the frontend already understands; unknown/unspecified stays null so
	 * budget filtering cannot accidentally treat it as cheap.
	 */
	private static Integer priceLevel(String value) {
		if (value == null) {
			return null;
		}
		return switch (value.trim().toUpperCase(Locale.ROOT)) {
			case "PRICE_LEVEL_FREE" -> 0;
			case "PRICE_LEVEL_INEXPENSIVE" -> 1;
			case "PRICE_LEVEL_MODERATE" -> 2;
			case "PRICE_LEVEL_EXPENSIVE" -> 3;
			case "PRICE_LEVEL_VERY_EXPENSIVE" -> 4;
			default -> null;
		};
	}

	private static String trimToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}

	// ---- Google JSON shapes (only the requested fields) ----

	@JsonIgnoreProperties(ignoreUnknown = true)
	record NearbyResponse(List<GooglePlace> places) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record GooglePlace(
			String id,
			String name,
			DisplayName displayName,
			String formattedAddress,
			LatLng location,
			String primaryType,
			List<String> types,
			Double rating,
			Integer userRatingCount,
			String priceLevel,
			List<GooglePhoto> photos,
			OpeningHours currentOpeningHours,
			OpeningHours regularOpeningHours,
			String nationalPhoneNumber,
			String websiteUri,
			String googleMapsUri) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record GooglePhoto(
			String name,
			Integer widthPx,
			Integer heightPx,
			List<GoogleAttribution> authorAttributions) {
	}

	record GoogleAttribution(String authorName, String authorUrl, String photoUri) {
	}

	record DisplayName(String text) {
	}

	record LatLng(Double latitude, Double longitude) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record OpeningHours(Boolean openNow, List<String> weekdayDescriptions) {
	}

	record NearbyRequest(
			List<String> includedTypes,
			int maxResultCount,
			String rankPreference,
			LocationRestriction locationRestriction,
			String languageCode,
			String regionCode) {
	}

	record LocationRestriction(Circle circle) {
	}

	record Circle(Center center, int radius) {
	}

	record Center(double latitude, double longitude) {
	}

}
