package com.makanlaah.controller;

import com.makanlaah.client.MapPreviewClient;
import com.makanlaah.client.PlaceProvider;
import com.makanlaah.dto.PlaceDetailsResponse;
import com.makanlaah.exception.ResourceNotFoundException;
import com.makanlaah.service.DiscoveryService;
import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public, curated place data. Raw Google payloads are never returned and the
 * Google API key never leaves the backend: photo bytes and map tiles are
 * streamed through this API instead of exposing Google URLs to the browser.
 */
@RestController
@RequestMapping("/api/v1/places")
public class PlaceController {

	/** Max width accepted from the browser; larger values are clamped. */
	private static final int MAX_BROWSER_WIDTH_PX = 1600;

	private final DiscoveryService discoveryService;
	private final PlaceProvider placeProvider;
	private final MapPreviewClient mapPreviewClient;

	public PlaceController(DiscoveryService discoveryService, PlaceProvider placeProvider,
			MapPreviewClient mapPreviewClient) {
		this.discoveryService = discoveryService;
		this.placeProvider = placeProvider;
		this.mapPreviewClient = mapPreviewClient;
	}

	@GetMapping("/{placeId}")
	public PlaceDetailsResponse details(@PathVariable String placeId) {
		return this.discoveryService.details(placeId);
	}

	/**
	 * Static map preview centered on the place's real coordinates, for cards
	 * that have no Google photo. A map tile is location data, not a photograph
	 * of the restaurant, so no photo attribution or label applies.
	 */
	@GetMapping("/{placeId}/map")
	public ResponseEntity<byte[]> map(
			@PathVariable String placeId,
			@RequestParam(defaultValue = "400") int width,
			@RequestParam(defaultValue = "250") int height) {

		PlaceDetailsResponse place = this.discoveryService.details(placeId);
		if (place.lat() == null || place.lng() == null) {
			throw new ResourceNotFoundException("No coordinates for this place, so no map preview is possible.");
		}
		return withImageHeaders(this.mapPreviewClient.mapPreview(place.lat(), place.lng(), width, height));
	}

	/**
	 * Streams a place photo. Google photo names are short-lived, so responses
	 * are cached only briefly and never stored server-side.
	 */
	@GetMapping("/photo/**")
	public ResponseEntity<byte[]> photo(
			@RequestParam(defaultValue = "640") int maxWidthPx,
			jakarta.servlet.http.HttpServletRequest request) {

		int width = Math.max(50, Math.min(MAX_BROWSER_WIDTH_PX, maxWidthPx));
		// The "**" segment after /photo/ is the Google photo resource name
		// (places/{id}/photos/{ref}); the wildcard path is extracted manually.
		String marker = "/api/v1/places/photo/";
		String path = request.getRequestURI();
		int index = path.indexOf(marker);
		String photoName = index < 0 ? "" : path.substring(index + marker.length());
		return withImageHeaders(this.placeProvider.photoMedia(photoName, width));
	}

	private static ResponseEntity<byte[]> withImageHeaders(ResponseEntity<byte[]> upstream) {
		ResponseEntity.BodyBuilder builder = ResponseEntity.status(upstream.getStatusCode())
			.contentType(upstream.getHeaders().getContentType() == null
				? MediaType.IMAGE_JPEG
				: upstream.getHeaders().getContentType())
			.cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePublic());
		if (upstream.getBody() == null) {
			return builder.build();
		}
		return builder.body(upstream.getBody());
	}

}
