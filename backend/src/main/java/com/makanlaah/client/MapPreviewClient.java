package com.makanlaah.client;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import com.makanlaah.config.GooglePlacesProperties;
import com.makanlaah.exception.ApiException;
import com.makanlaah.exception.ProviderNotConfiguredException;
import com.makanlaah.exception.PlaceProviderException;
import com.makanlaah.exception.ResourceNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;

/**
 * Static map tile previews for places without a photo.
 *
 * <p>The Google Maps Static API is called server-side with the same Google key
 * used for Places, so the key never reaches the browser and the tile URL is
 * never exposed. Tiles are determined entirely by the coordinates the caller
 * already owns; nothing about the place is sent beyond a single marker.</p>
 */
@Component
public class MapPreviewClient {

	private static final Logger log = LoggerFactory.getLogger(MapPreviewClient.class);

	/** Map tiles barely change; an hour of shared caching cuts billed loads. */
	private static final String MAPS_STATIC_BASE_URL = "https://maps.googleapis.com/maps/api/staticmap";

	private final RestClient restClient;
	private final GooglePlacesProperties properties;

	public MapPreviewClient(RestClient googlePlacesRestClient, GooglePlacesProperties properties) {
		// Shares the Places client's timeouts and base URL is absolute below.
		this.restClient = googlePlacesRestClient;
		this.properties = properties;
	}

	/**
	 * Fetches a static map centered on the marker at the given coordinates.
	 *
	 * @param latitude marker latitude, clamped to the valid range
	 * @param longitude marker longitude, clamped to the valid range
	 * @param widthPx tile width, clamped to 100-640 by the Static Maps API
	 * @param heightPx tile height, clamped to 100-640
	 * @return the map image bytes, never stored server-side
	 */
	public ResponseEntity<byte[]> mapPreview(double latitude, double longitude, int widthPx, int heightPx) {
		requireApiKey();

		if (!Double.isFinite(latitude) || latitude < -90 || latitude > 90
				|| !Double.isFinite(longitude) || longitude < -180 || longitude > 180) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST",
				"map coordinates are not valid.");
		}

		int width = Math.max(100, Math.min(640, widthPx));
		int height = Math.max(100, Math.min(640, heightPx));
		String size = width + "x" + height;

		try {
			return this.restClient.get()
				.uri(MAPS_STATIC_BASE_URL
					+ "?center=" + latitude + "," + longitude
					+ "&zoom=16"
					+ "&size=" + size
					+ "&scale=2"
					+ "&maptype=roadmap"
					+ "&markers=color:0x477a49%7C" + latitude + "," + longitude)
				.header("key", this.properties.apiKey())
				.accept(MediaType.IMAGE_PNG)
				.retrieve()
				.toEntity(byte[].class);
		}
		catch (RestClientResponseException exception) {
			log.warn("Static map request returned HTTP {}", exception.getStatusCode().value());
			if (exception.getStatusCode().value() == HttpStatus.NOT_FOUND.value()) {
				throw new ResourceNotFoundException("Map preview not found.");
			}
			throw new PlaceProviderException();
		}
		catch (ResourceAccessException exception) {
			log.warn("Static map request could not be reached: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
		catch (RestClientException exception) {
			log.warn("Static map request failed: {}", exception.getClass().getSimpleName());
			throw new PlaceProviderException();
		}
	}

	private void requireApiKey() {
		if (!this.properties.configured()) {
			throw new ProviderNotConfiguredException();
		}
	}

}
