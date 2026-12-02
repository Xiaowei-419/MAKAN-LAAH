package com.makanlaah.service;

import com.makanlaah.client.RouteProvider;
import com.makanlaah.client.RouteProvider.RouteLeg;
import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.dto.RouteCompareRequest;
import com.makanlaah.dto.RouteComparisonResponse;
import com.makanlaah.exception.ApiException;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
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

	private static final List<TravelMode> ALL_MODES = List.of(
		TravelMode.WALK, TravelMode.DRIVE, TravelMode.TRANSIT);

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

		List<RouteComparisonResponse.RouteOption> options = normalizeModes(request.modes()).stream()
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
		if (leg == null || (leg.durationSeconds() == null && leg.distanceMeters() == null)) {
			return new RouteComparisonResponse.RouteOption(
				mode.name(), false, null, null, null, noRouteMessage(mode));
		}

		return new RouteComparisonResponse.RouteOption(
			mode.name(), true, leg.durationSeconds(), leg.distanceMeters(), null, null);
	}

	private static List<TravelMode> normalizeModes(List<String> requested) {
		if (requested == null || requested.isEmpty()) {
			return ALL_MODES;
		}

		Set<TravelMode> modes = new LinkedHashSet<>();
		for (String value : requested) {
			if (value == null || value.isBlank()) {
				throw invalid("modes must not contain blank values.");
			}
			try {
				modes.add(TravelMode.valueOf(value.trim().toUpperCase(Locale.ROOT)));
			}
			catch (IllegalArgumentException exception) {
				throw invalid("modes contains an unsupported travel mode.");
			}
		}
		return List.copyOf(modes);
	}

	private static String noRouteMessage(TravelMode mode) {
		return switch (mode) {
			case WALK -> "No walking route found.";
			case DRIVE -> "No driving route found.";
			case TRANSIT -> "No transit route found.";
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
