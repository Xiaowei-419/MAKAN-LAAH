package com.makanlaah.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.makanlaah.config.GoogleRoutesProperties;
import com.makanlaah.exception.RouteProviderException;
import com.makanlaah.exception.ProviderRateLimitedException;
import com.makanlaah.exception.RouteProviderNotConfiguredException;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

/**
 * Google Routes API client.
 *
 * <p>Only duration and distance are requested through the field mask; raw Google
 * payloads never leave this class. The API key travels in the
 * {@code X-Goog-Api-Key} header and is never logged or returned.</p>
 */
@Component
public class GoogleRoutesClient implements RouteProvider {

	private static final Logger log = LoggerFactory.getLogger(GoogleRoutesClient.class);

	private static final String FIELD_MASK = "routes.duration,routes.distanceMeters";

	/** Routes API returns durations as protobuf strings such as {@code "354s"}. */
	private static final Pattern DURATION_PATTERN = Pattern.compile("^(\\d+)(?:\\.\\d+)?s$");

	private final RestClient restClient;
	private final String apiKey;
	private final String languageCode;
	private final String regionCode;

	public GoogleRoutesClient(@Qualifier("googleRoutesRestClient") RestClient restClient,
			GoogleRoutesProperties properties) {
		this.restClient = restClient;
		this.apiKey = properties.apiKey();
		this.languageCode = properties.languageCode();
		this.regionCode = properties.regionCode();
	}

	@Override
	public RouteLeg computeRoute(double originLat, double originLng, double destLat, double destLng,
			TravelMode mode) {

		requireApiKey();

		ComputeRoutesRequest request = new ComputeRoutesRequest(
			new Waypoint(new Location(new LatLng(originLat, originLng))),
			new Waypoint(new Location(new LatLng(destLat, destLng))),
			mode.name(),
			this.languageCode,
			this.regionCode);

		try {
			ComputeRoutesResponse response = this.restClient.post()
				.uri("/directions/v2:computeRoutes")
				.header("X-Goog-Api-Key", this.apiKey)
				.header("X-Goog-FieldMask", FIELD_MASK)
				.contentType(MediaType.APPLICATION_JSON)
				.body(request)
				.retrieve()
				.body(ComputeRoutesResponse.class);

			if (response == null || response.routes() == null || response.routes().isEmpty()) {
				return null;
			}

			GoogleRoute route = response.routes().get(0);
			Integer durationSeconds = durationSeconds(route.duration());
			Integer distanceMeters = route.distanceMeters();
			if (durationSeconds == null && distanceMeters == null) {
				return null;
			}
			return new RouteLeg(durationSeconds, distanceMeters);
		}
		catch (RestClientResponseException exception) {
			// Log only the status: the response body may echo request details, and the
			// key must never be near a log line.
			log.warn("Routes provider returned HTTP {}", exception.getStatusCode().value());
			if (exception.getStatusCode().value() == 429) {
				throw new ProviderRateLimitedException();
			}
			throw new RouteProviderException();
		}
		catch (ResourceAccessException exception) {
			log.warn("Routes provider could not be reached: {}", exception.getClass().getSimpleName());
			throw new RouteProviderException();
		}
		catch (RestClientException exception) {
			log.warn("Routes provider call failed: {}", exception.getClass().getSimpleName());
			throw new RouteProviderException();
		}
	}

	private void requireApiKey() {
		if (this.apiKey == null || this.apiKey.isBlank()) {
			throw new RouteProviderNotConfiguredException();
		}
	}

	static Integer durationSeconds(String value) {
		if (value == null) {
			return null;
		}
		Matcher matcher = DURATION_PATTERN.matcher(value.trim());
		if (!matcher.matches()) {
			return null;
		}
		try {
			long seconds = Long.parseLong(matcher.group(1));
			return seconds > Integer.MAX_VALUE ? null : (int) seconds;
		}
		catch (NumberFormatException exception) {
			return null;
		}
	}

	// ---- Google JSON shapes (only the requested fields) ----

	record ComputeRoutesRequest(
			Waypoint origin,
			Waypoint destination,
			String travelMode,
			String languageCode,
			String regionCode) {
	}

	record Waypoint(Location location) {
	}

	record Location(LatLng latLng) {
	}

	record LatLng(double latitude, double longitude) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record ComputeRoutesResponse(List<GoogleRoute> routes) {
	}

	@JsonIgnoreProperties(ignoreUnknown = true)
	record GoogleRoute(String duration, Integer distanceMeters) {
	}

}
