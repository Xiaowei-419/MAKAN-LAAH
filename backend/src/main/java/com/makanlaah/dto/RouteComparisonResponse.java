package com.makanlaah.dto;

import java.util.List;

/**
 * Real route values for every requested travel mode.
 *
 * <p>A mode with {@code available=false} has no duration or distance. The
 * service never substitutes a straight-line guess or a made-up time.</p>
 */
public record RouteComparisonResponse(
		Endpoint origin,
		Endpoint destination,
		List<RouteOption> modes) {

	public record Endpoint(double lat, double lng) {
	}

	public record RouteOption(
			String mode,
			boolean available,
			Integer durationSeconds,
			Integer distanceMeters,
			String summary,
			String message) {
	}

}
