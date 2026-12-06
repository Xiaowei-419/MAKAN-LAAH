package com.makanlaah.service;

import com.makanlaah.client.PlaceProvider;
import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.client.RouteProvider;
import com.makanlaah.client.RouteProvider.RouteLeg;
import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.dto.PlaceDetailsResponse;
import com.makanlaah.dto.PlaceRecommendationResponse;
import com.makanlaah.dto.PlaceRecommendationResponse.Components;
import com.makanlaah.dto.PlaceRecommendationResponse.ModeScore;
import com.makanlaah.dto.PlaceRecommendationResponse.RecommendationDetails;
import com.makanlaah.dto.RecommendationRequest;
import com.makanlaah.dto.RouteComparisonResponse;
import com.makanlaah.exception.ApiException;
import com.makanlaah.exception.RouteProviderException;
import com.makanlaah.exception.RouteProviderNotConfiguredException;
import com.makanlaah.service.recommendation.RecommendationService;
import com.makanlaah.service.recommendation.RecommendationService.FoodMatch;
import com.makanlaah.service.recommendation.RecommendationService.PlaceSignals;
import com.makanlaah.service.recommendation.RecommendationService.Preferences;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Composes real place details, real route durations and the deterministic
 * recommendation score for one place.
 *
 * <p>Route failures are reported per mode instead of failing the whole place
 * page: a missing or failed route leaves that mode's final score {@code null}
 * and adds an explicit reason. The stricter {@code /api/v1/routes/compare}
 * endpoint keeps its 502/503 contract.</p>
 */
@Service
public class PlaceRecommendationService {

	private final PlaceProvider placeProvider;
	private final RouteProvider routeProvider;
	private final RecommendationService recommendationService;

	public PlaceRecommendationService(PlaceProvider placeProvider, RouteProvider routeProvider,
			RecommendationService recommendationService) {
		this.placeProvider = placeProvider;
		this.routeProvider = routeProvider;
		this.recommendationService = recommendationService;
	}

	public PlaceRecommendationResponse recommend(RecommendationRequest request) {
		if (request == null || request.placeId() == null || request.placeId().isBlank()) {
			throw invalid("placeId is required.");
		}

		RecommendationRequest.Preferences requestedPreferences = request.preferences();
		List<String> foodTypes = PlaceTypes.normalizePreferences(
			requestedPreferences == null ? null : requestedPreferences.foodTypes());
		List<TravelMode> modes = RouteModes.normalize(request.modes());

		PlaceDetail detail = this.placeProvider.placeDetails(request.placeId().trim());

		Integer budget = requestedPreferences == null ? null : requestedPreferences.budget();
		Integer radiusMeters = requestedPreferences == null
			? null
			: requestedPreferences.radiusMeters();

		Integer straightLineDistance = null;
		if (request.origin() != null) {
			requireCoordinates(request.origin().lat(), request.origin().lng());
			straightLineDistance = DiscoveryService.distanceMeters(
				request.origin().lat(), request.origin().lng(),
				detail.latitude(), detail.longitude());
		}

		FoodMatch foodMatch = this.recommendationService.foodMatch(
			new PlaceSignals(
				detail.category(),
				detail.types(),
				detail.rating(),
				detail.reviewCount(),
				detail.priceLevel(),
				straightLineDistance),
			new Preferences(
				foodTypes.isEmpty() ? null : foodTypes,
				budget,
				radiusMeters));

		List<String> reasons = new ArrayList<>(foodMatch.reasons());
		List<RouteComparisonResponse.RouteOption> routes = new ArrayList<>();
		Map<TravelMode, Integer> durations = new LinkedHashMap<>();

		if (request.origin() != null && detail.latitude() != null && detail.longitude() != null) {
			// Double.compare, not ==: these are boxed Doubles, and == would
			// compare object identity instead of the coordinates.
			boolean samePoint = Double.compare(request.origin().lat(), detail.latitude()) == 0
				&& Double.compare(request.origin().lng(), detail.longitude()) == 0;
			if (samePoint) {
				reasons.add("You are already at this place, so no journey is needed.");
				for (TravelMode mode : modes) {
					routes.add(new RouteComparisonResponse.RouteOption(
						mode.name(), false, null, null, null,
						"You are already at this place."));
					durations.put(mode, null);
				}
			}
			else {
				for (TravelMode mode : modes) {
					RouteComparisonResponse.RouteOption option = routeOption(
						request.origin(), detail, mode, reasons);
					routes.add(option);
					durations.put(mode, option.available() ? option.durationSeconds() : null);
				}
			}
		}
		else {
			String message = request.origin() == null
				? "Add a starting point to compare journeys."
				: "This place has no coordinates, so a route cannot be computed.";
			reasons.add(message);
			for (TravelMode mode : modes) {
				routes.add(new RouteComparisonResponse.RouteOption(
					mode.name(), false, null, null, null, message));
				durations.put(mode, null);
			}
		}

		List<ModeScore> finalScores = this.recommendationService.modeScores(foodMatch, durations)
			.stream()
			.map(score -> new ModeScore(
				score.mode(), score.accessibilityScore(), score.finalScore()))
			.toList();
		PlaceDetailsResponse place = PlaceMapper.details(
			detail, straightLineDistance, foodMatch.score(), reasons, budget);

		return new PlaceRecommendationResponse(
			place,
			List.copyOf(routes),
			new RecommendationDetails(
				foodMatch.score(),
				new Components(
					foodMatch.cuisineScore(),
					foodMatch.budgetScore(),
					foodMatch.ratingScore(),
					foodMatch.distanceScore()),
				finalScores,
				List.copyOf(reasons)));
	}

	private RouteComparisonResponse.RouteOption routeOption(RecommendationRequest.Origin origin,
			PlaceDetail detail, TravelMode mode, List<String> reasons) {

		String label = modeLabel(mode);
		try {
			RouteLeg leg = this.routeProvider.computeRoute(
				origin.lat(), origin.lng(), detail.latitude(), detail.longitude(), mode);

			// A partially-populated leg is kept honest: only real values survive,
			// and nonsense values never display as a zero-minute journey.
			Integer duration = leg == null ? null : sane(leg.durationSeconds(), 0, 60 * 60 * 24);
			Integer distance = leg == null ? null : sane(leg.distanceMeters(), 0, 1_000 * 1000);
			if (leg == null || (duration == null && distance == null)) {
				reasons.add("No " + label + " route found");
				return new RouteComparisonResponse.RouteOption(
					mode.name(), false, null, null, null, noRouteMessage(mode));
			}

			reasons.add(formatDuration(duration) + " " + label);
			return new RouteComparisonResponse.RouteOption(
				mode.name(), true, duration, distance, null, null);
		}
		catch (RouteProviderNotConfiguredException exception) {
			reasons.add(label + " route data is not configured, so the " + label.toLowerCase(Locale.ROOT)
				+ " score is unavailable.");
			return new RouteComparisonResponse.RouteOption(
				mode.name(), false, null, null, null,
				"Live route data is not configured on this server yet.");
		}
		catch (RouteProviderException exception) {
			reasons.add(label + " route provider is unavailable, so the " + label.toLowerCase(Locale.ROOT)
				+ " score is unavailable.");
			return new RouteComparisonResponse.RouteOption(
				mode.name(), false, null, null, null,
				"The route provider is unavailable right now. Please try again.");
		}
	}

	/** Clamps nonsense to null: a provider value outside sane bounds is dropped. */
	private static Integer sane(Integer value, int min, int max) {
		if (value == null || value < min || value > max) {
			return null;
		}
		return value;
	}

	private static String noRouteMessage(TravelMode mode) {
		return switch (mode) {
			case WALK -> "No Walking route found.";
			case DRIVE -> "No Driving route found.";
			case TRANSIT -> "No Transit route found.";
		};
	}

	private static String modeLabel(TravelMode mode) {
		// Capitalised so reason lines start with an uppercase letter
		// ("2 min Walking", "No Walking route found").
		return switch (mode) {
			case WALK -> "Walking";
			case DRIVE -> "Driving";
			case TRANSIT -> "Transit";
		};
	}

	private static String formatDuration(Integer seconds) {
		if (seconds == null) {
			return "Unknown time";
		}
		int minutes = Math.max(1, (int) Math.round(seconds / 60.0));
		if (minutes < 60) {
			return minutes + " min";
		}
		int hours = minutes / 60;
		int remainder = minutes % 60;
		return remainder == 0 ? hours + " h" : hours + " h " + remainder + " min";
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
