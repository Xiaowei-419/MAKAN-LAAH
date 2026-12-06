package com.makanlaah.service;

import com.makanlaah.client.RouteProvider;
import com.makanlaah.client.RouteProvider.RouteLeg;
import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.dto.RouteCompareRequest;
import com.makanlaah.dto.RouteComparisonResponse;
import com.makanlaah.exception.ApiException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Route comparison orchestration.
 *
 * <p>Every duration and distance comes from the provider. When a mode has no
 * route the response marks it unavailable with an explanation; it is never
 * replaced by a straight-line estimate or a guessed time.</p>
 */
@Service
public class RouteService {

	private final RouteProvider routeProvider;

	public RouteService(RouteProvider routeProvider) {
		this.routeProvider = routeProvider;
	}

	public RouteComparisonResponse compare(RouteCompareRequest request) {
		if (request == null || request.origin() == null || request.destination() == null) {
			throw invalid("origin and destination are required.");
		}

		double originLat = request.origin().lat();
		double originLng = request.origin().lng();
		double destLat = request.destination().lat();
		double destLng = request.destination().lng();
		requireCoordinates(originLat, originLng);
		requireCoordinates(destLat, destLng);
		requireDistinctEndpoints(originLat, originLng, destLat, destLng);

		List<RouteComparisonResponse.RouteOption> options = RouteModes.normalize(request.modes()).stream()
			.map(mode -> option(mode, originLat, originLng, destLat, destLng))
			.toList();

		return new RouteComparisonResponse(
			new RouteComparisonResponse.Endpoint(originLat, originLng),
			new RouteComparisonResponse.Endpoint(destLat, destLng),
			options);
	}

	private RouteComparisonResponse.RouteOption option(TravelMode mode, double originLat,
			double originLng, double destLat, double destLng) {

		RouteLeg leg = this.routeProvider.computeRoute(originLat, originLng, destLat, destLng, mode);
		if (leg == null) {
			return unavailable(mode, noRouteMessage(mode));
		}

		// A partially-populated leg is kept honest: only real values survive,
		// and nonsense values never display as a zero-minute journey.
		Integer duration = sane(leg.durationSeconds(), 0, 60 * 60 * 24);
		Integer distance = sane(leg.distanceMeters(), 0, 1_000 * 1000);
		if (duration == null && distance == null) {
			return unavailable(mode, noRouteMessage(mode));
		}

		return new RouteComparisonResponse.RouteOption(
			mode.name(), true, duration, distance, null, null);
	}

	private static RouteComparisonResponse.RouteOption unavailable(TravelMode mode, String message) {
		return new RouteComparisonResponse.RouteOption(
			mode.name(), false, null, null, null, message);
	}

	/** Clamps nonsense to null: a provider value outside sane bounds is dropped. */
	private static Integer sane(Integer value, int min, int max) {
		if (value == null || value < min || value > max) {
			return null;
		}
		return value;
	}

	/**
	 * A route from a point to itself has no journey; rejecting it up front
	 * avoids three meaningless provider calls.
	 */
	private static void requireDistinctEndpoints(double originLat, double originLng,
			double destLat, double destLng) {
		if (originLat == destLat && originLng == destLng) {
			throw invalid("origin and destination must be different points.");
		}
	}

	private static String noRouteMessage(TravelMode mode) {
		return switch (mode) {
			case WALK -> "No Walking route found.";
			case DRIVE -> "No Driving route found.";
			case TRANSIT -> "No Transit route found.";
		};
	}

	private static void requireCoordinates(double lat, double lng) {
		if (!Double.isFinite(lat) || lat < -90 || lat > 90
				|| !Double.isFinite(lng) || lng < -180 || lng > 180) {
			throw invalid("Coordinates are invalid.");
		}
	}

	private static ApiException invalid(String message) {
		return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", message);
	}

}
