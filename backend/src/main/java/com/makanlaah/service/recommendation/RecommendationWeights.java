package com.makanlaah.service.recommendation;

import com.makanlaah.client.RouteProvider.TravelMode;
import java.util.Map;

/**
 * Product settings for the deterministic recommendation score.
 *
 * <p>Keeping the weights and targets here makes the formula auditable and
 * unit-testable. No machine learning or hidden coefficients are involved.</p>
 */
public final class RecommendationWeights {

	/** FoodMatch = 0.35 x cuisine + 0.30 x budget + 0.20 x rating + 0.15 x distance. */
	public static final double CUISINE = 0.35;
	public static final double BUDGET = 0.30;
	public static final double RATING = 0.20;
	public static final double DISTANCE = 0.15;

	/** FinalScore = 0.70 x FoodMatch + 0.30 x Accessibility. */
	public static final double FOOD_MATCH = 0.70;
	public static final double ACCESSIBILITY = 0.30;

	/** A straight-line distance equal to this radius scores zero. */
	public static final int DEFAULT_DISTANCE_TARGET_METERS = 1500;

	/** Product travel targets, in seconds. */
	public static final Map<TravelMode, Integer> TARGET_DURATION_SECONDS = Map.of(
		TravelMode.WALK, 30 * 60,
		TravelMode.DRIVE, 40 * 60,
		TravelMode.TRANSIT, 60 * 60);

	/** At least two real signals are needed before showing a food-match score. */
	public static final int MIN_FOOD_MATCH_COMPONENTS = 2;

	private RecommendationWeights() {
	}

}
