package com.makanlaah.service;

import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.exception.ApiException;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.http.HttpStatus;

/**
 * Shared travel-mode validation for the route and recommendation endpoints.
 *
 * <p>An omitted or empty list means all three modes. Unknown modes are rejected
 * instead of silently ignored, and duplicates are computed once.</p>
 */
public final class RouteModes {

	public static final List<TravelMode> ALL = List.of(
		TravelMode.WALK, TravelMode.DRIVE, TravelMode.TRANSIT);

	private RouteModes() {
	}

	public static List<TravelMode> normalize(List<String> requested) {
		if (requested == null || requested.isEmpty()) {
			return ALL;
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

	private static ApiException invalid(String message) {
		return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", message);
	}

}
