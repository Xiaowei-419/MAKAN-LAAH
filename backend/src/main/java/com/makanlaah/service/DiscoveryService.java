package com.makanlaah.service;

import com.makanlaah.client.PlaceProvider;
import com.makanlaah.client.PlaceProvider.PlaceCandidate;
import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.dto.DiscoveryRequest;
import com.makanlaah.dto.DiscoveryResponse;
import com.makanlaah.dto.PlaceDetailsResponse;
import com.makanlaah.dto.PlaceSummary;
import com.makanlaah.exception.ApiException;
import com.makanlaah.service.recommendation.RecommendationService;
import com.makanlaah.service.recommendation.RecommendationService.FoodMatch;
import com.makanlaah.service.recommendation.RecommendationService.PlaceSignals;
import com.makanlaah.service.recommendation.RecommendationService.Preferences;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Guest discovery orchestration.
 *
 * <p>All rules here are deliberately truthful: a place is only removed by a
 * filter when the provider actually supplied the field. When a budget or
 * open-now filter is set, a place with an unknown value is excluded rather than
 * guessed into or out of the result set.</p>
 */
@Service
public class DiscoveryService {

	static final int DEFAULT_RADIUS_METERS = 1500;

	private final PlaceProvider placeProvider;
	private final RecommendationService recommendationService;

	public DiscoveryService(PlaceProvider placeProvider,
			RecommendationService recommendationService) {
		this.placeProvider = placeProvider;
		this.recommendationService = recommendationService;
	}

	public DiscoveryResponse discover(DiscoveryRequest request) {
		if (request == null || request.origin() == null) {
			throw invalid("origin is required.");
		}

		double lat = request.origin().lat();
		double lng = request.origin().lng();
		requireCoordinates(lat, lng);

		List<String> requestedFoodTypes = request.foodTypes() == null || request.foodTypes().isEmpty()
			? null
			: PlaceTypes.normalizePreferences(request.foodTypes());
		List<String> searchTypes = requestedFoodTypes == null
			? PlaceTypes.DEFAULT_SEARCH_TYPES
			: requestedFoodTypes;

		return search(lat, lng,
			validateRadius(request.radiusMeters()),
			validateBudget(request.budget()),
			searchTypes,
			requestedFoodTypes,
			Boolean.TRUE.equals(request.openNow()));
	}

	/** Frontend-friendly GET alias used by the results grid. */
	public DiscoveryResponse nearby(double lat, double lng, Integer radiusMeters, Integer budget,
			String category, boolean openNow) {

		requireCoordinates(lat, lng);

		List<String> requestedFoodTypes = category == null || category.isBlank()
			? null
			: categoryTypes(category);
		List<String> searchTypes = requestedFoodTypes == null
			? PlaceTypes.DEFAULT_SEARCH_TYPES
			: requestedFoodTypes;

		return search(lat, lng,
			validateRadius(radiusMeters),
			validateBudget(budget),
			searchTypes,
			requestedFoodTypes,
			openNow);
	}

	public PlaceDetailsResponse details(String placeId) {
		PlaceDetail detail = this.placeProvider.placeDetails(placeId);
		return PlaceMapper.details(detail, null, null, null);
	}

	private DiscoveryResponse search(double lat, double lng, int radiusMeters, Integer budget,
			List<String> searchTypes, List<String> requestedFoodTypes, boolean openNow) {

		List<PlaceCandidate> candidates = this.placeProvider.searchNearby(
			lat, lng, radiusMeters, Set.copyOf(searchTypes));

		List<PlaceSummary> results = candidates == null
			? List.of()
			: candidates.stream()
				.filter(Objects::nonNull)
				.filter(candidate -> matchesBudget(candidate, budget))
				.filter(candidate -> matchesOpenNow(candidate, openNow))
				.map(candidate -> toSummary(candidate, lat, lng, radiusMeters,
					requestedFoodTypes, budget))
				.sorted(Comparator
					.comparing(PlaceSummary::score,
						Comparator.nullsLast(Comparator.reverseOrder()))
					.thenComparing(PlaceSummary::distanceMeters,
						Comparator.nullsLast(Comparator.naturalOrder())))
				.toList();

		return DiscoveryResponse.of(results);
	}

	private static boolean matchesBudget(PlaceCandidate candidate, Integer budget) {
		// A budget is an upper bound: a cheaper category also fits. Unknown
		// price stays excluded when a budget is set, as before, so it can never
		// be silently guessed into the results.
		return budget == null
			|| (candidate.priceLevel() != null && candidate.priceLevel() <= budget);
	}

	private static boolean matchesOpenNow(PlaceCandidate candidate, boolean openNow) {
		return !openNow || Boolean.TRUE.equals(candidate.openNow());
	}

	private PlaceSummary toSummary(PlaceCandidate candidate, double originLat, double originLng,
			int radiusMeters, List<String> requestedFoodTypes, Integer budget) {

		Integer distance = distanceMeters(originLat, originLng,
			candidate.latitude(), candidate.longitude());

		FoodMatch foodMatch = this.recommendationService.foodMatch(
			new PlaceSignals(
				candidate.category(),
				candidate.types(),
				candidate.rating(),
				candidate.reviewCount(),
				candidate.priceLevel(),
				distance),
			new Preferences(requestedFoodTypes, budget, radiusMeters));

		return new PlaceSummary(
			candidate.placeId(),
			candidate.name(),
			candidate.category(),
			candidate.address(),
			candidate.rating(),
			candidate.reviewCount(),
			candidate.priceLevel(),
			distance,
			candidate.openNow(),
			PlaceMapper.photoUrl(candidate.photo()),
			candidate.latitude(),
			candidate.longitude(),
			foodMatch.score(),
			foodMatch.reasons(),
			PlaceMapper.attributions(candidate.photo()),
			PlaceMapper.budgetStatus(candidate.priceLevel(), budget));
	}

	/** Great-circle distance in metres; null when the provider gave no point. */
	static Integer distanceMeters(double originLat, double originLng, Double lat, Double lng) {
		if (lat == null || lng == null) {
			return null;
		}

		double earthRadiusMeters = 6_371_000.0;
		double dLat = Math.toRadians(lat - originLat);
		double dLng = Math.toRadians(lng - originLng);
		double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
			+ Math.cos(Math.toRadians(originLat)) * Math.cos(Math.toRadians(lat))
				* Math.sin(dLng / 2) * Math.sin(dLng / 2);
		double c = 2 * Math.asin(Math.min(1.0, Math.sqrt(a)));
		return (int) Math.round(earthRadiusMeters * c);
	}

	private static List<String> categoryTypes(String category) {
		if (category == null || category.isBlank()) {
			return PlaceTypes.DEFAULT_SEARCH_TYPES;
		}
		String normalized = category.trim().toLowerCase(java.util.Locale.ROOT);
		if (!PlaceTypes.FOOD_TYPES.contains(normalized)) {
			throw invalid("category is not a supported place type.");
		}
		return List.of(normalized);
	}

	private static int validateRadius(Integer radiusMeters) {
		if (radiusMeters == null) {
			return DEFAULT_RADIUS_METERS;
		}
		if (radiusMeters < 1 || radiusMeters > 50_000) {
			throw invalid("radiusMeters must be between 1 and 50000.");
		}
		return radiusMeters;
	}

	private static Integer validateBudget(Integer budget) {
		if (budget != null && (budget < 1 || budget > 4)) {
			throw invalid("budget must be between 1 and 4.");
		}
		return budget;
	}

	private static void requireCoordinates(double lat, double lng) {
		if (!Double.isFinite(lat) || lat < -90 || lat > 90) {
			throw invalid("lat must be between -90 and 90.");
		}
		if (!Double.isFinite(lng) || lng < -180 || lng > 180) {
			throw invalid("lng must be between -180 and 180.");
		}
	}

	private static ApiException invalid(String message) {
		return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", message);
	}

}
