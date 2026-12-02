package com.makanlaah.client;

/**
 * The route data the comparison service needs, independent of the provider.
 *
 * <p>Keeping this narrow interface makes the comparison rules testable without
 * HTTP and lets another provider be added later without touching the service.</p>
 */
public interface RouteProvider {

	/**
	 * Compute one route between two points.
	 *
	 * @return the real route, or {@code null} when the provider returned no route
	 * @throws com.makanlaah.exception.RouteProviderNotConfiguredException when no
	 *         key is configured
	 * @throws com.makanlaah.exception.RouteProviderException when the provider
	 *         call fails
	 */
	RouteLeg computeRoute(double originLat, double originLng, double destLat, double destLng,
			TravelMode mode);

	enum TravelMode {
		WALK, DRIVE, TRANSIT
	}

	/** Real provider values only; null means the provider did not supply it. */
	record RouteLeg(Integer durationSeconds, Integer distanceMeters) {
	}

}
