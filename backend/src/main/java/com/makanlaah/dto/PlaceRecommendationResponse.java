package com.makanlaah.dto;

import java.util.List;

/**
 * Curated place details, real route options and the deterministic recommendation
 * for one place.
 *
 * <p>{@code place.distanceMeters} is the straight-line distance. Route distances
 * live inside {@code routes} and are never mixed with the straight-line value.
 * A {@code null} final score means the route duration was unavailable; it is not
 * zero and it is not guessed.</p>
 */
public record PlaceRecommendationResponse(
		PlaceDetailsResponse place,
		List<RouteComparisonResponse.RouteOption> routes,
		RecommendationDetails recommendation) {

	public record RecommendationDetails(
			Double foodMatchScore,
			Components components,
			List<ModeScore> finalScores,
			List<String> reasons) {
	}

	/** Each component is 0-100, or null when the source data was missing. */
	public record Components(
			Double cuisine,
			Double budget,
			Double rating,
			Double distance) {
	}

	public record ModeScore(
			String mode,
			Double accessibilityScore,
			Double finalScore) {
	}

}
