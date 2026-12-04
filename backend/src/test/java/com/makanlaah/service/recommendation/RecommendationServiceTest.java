package com.makanlaah.service.recommendation;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.service.recommendation.RecommendationService.FoodMatch;
import com.makanlaah.service.recommendation.RecommendationService.ModeScore;
import com.makanlaah.service.recommendation.RecommendationService.PlaceSignals;
import com.makanlaah.service.recommendation.RecommendationService.Preferences;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class RecommendationServiceTest {

	private final RecommendationService service = new RecommendationService();

	@Test
	void completeDataUsesTheDocumentedFoodMatchFormula() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("malaysian_restaurant",
				List.of("malaysian_restaurant", "restaurant"),
				4.0, 100, 2, 750),
			new Preferences(List.of("malaysian_restaurant"), 2, 1500));

		// 0.35x100 + 0.30x100 + 0.20x80 + 0.15x50 = 88.5
		assertEquals(88.5, result.score(), 0.001);
		assertEquals(100.0, result.cuisineScore(), 0.001);
		assertEquals(100.0, result.budgetScore(), 0.001);
		assertEquals(80.0, result.ratingScore(), 0.001);
		assertEquals(50.0, result.distanceScore(), 0.001);
		assertReason(result, "Matches your malaysian restaurant search.");
		assertReason(result, "Possibly fits your moderate budget (Google price level 2 is a category, not a confirmed menu price — check the menu).");
		assertReason(result, "Rated 4.0/5 from 100 reviews.");
		assertReason(result, "750 m away in a straight line.");
	}

	@Test
	void unknownPriceIsNotScoredAndNeverClaimsABudgetFit() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("malaysian_restaurant",
				List.of("malaysian_restaurant"),
				4.0, 100, null, 750),
			new Preferences(List.of("malaysian_restaurant"), 2, 1500));

		assertNull(result.budgetScore());
		// 0.35x100 + 0.20x80 + 0.15x50 over 0.70 total weight = 83.6
		assertEquals(83.6, result.score(), 0.001);
		assertReason(result, "Price unknown — budget fit is not scored.");
		assertTrue(result.reasons().stream().noneMatch(reason -> reason.startsWith("Fits your")));
	}

	@Test
	void missingRatingIsReportedAndRenormalised() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("malaysian_restaurant",
				List.of("malaysian_restaurant"),
				null, null, 2, 750),
			new Preferences(List.of("malaysian_restaurant"), 2, 1500));

		assertNull(result.ratingScore());
		// 0.35x100 + 0.30x100 + 0.15x50 over 0.80 total weight = 90.6
		assertEquals(90.6, result.score(), 0.001);
		assertReason(result, "Rating unavailable, so rating fit is not scored.");
	}

	@Test
	void noPreferencesStillUsesTheFormulaButSaysSo() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("restaurant", List.of("restaurant"), 4.0, 100, 2, 750),
			null);

		assertNull(result.cuisineScore());
		assertNull(result.budgetScore());
		assertEquals(88.5, result.score(), 0.001);
		assertReason(result, "No cuisine preference set.");
		assertReason(result, "No budget preference set.");
	}

	@Test
	void preferencesAloneCannotProduceAPerfectScore() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("malaysian_restaurant",
				List.of("malaysian_restaurant"),
				null, null, 2, null),
			new Preferences(List.of("malaysian_restaurant"), 2, 1500));

		assertNull(result.score());
		assertReason(result, "Not enough real data to show a food-match score.");
	}

	@Test
	void cuisineMismatchIsZeroAndExplained() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("chinese_restaurant", List.of("chinese_restaurant"),
				4.0, 100, 2, 750),
			new Preferences(List.of("malaysian_restaurant"), 2, 1500));

		assertEquals(0.0, result.cuisineScore(), 0.001);
		assertReason(result, "Cuisine type does not match your filter.");
		// 0.35x0 + 0.30x100 + 0.20x80 + 0.15x50 = 53.5
		assertEquals(53.5, result.score(), 0.001);
	}

	@Test
	void accessibilityUsesTheDocumentedTargetsAndClampsAtZero() {
		assertEquals(50.0, this.service.accessibility(TravelMode.WALK, 900), 0.001);
		assertEquals(0.0, this.service.accessibility(TravelMode.WALK, 1800), 0.001);
		assertEquals(0.0, this.service.accessibility(TravelMode.WALK, 3600), 0.001);
		assertEquals(100.0, this.service.accessibility(TravelMode.WALK, 0), 0.001);
		assertEquals(50.0, this.service.accessibility(TravelMode.DRIVE, 1200), 0.001);
		assertEquals(50.0, this.service.accessibility(TravelMode.TRANSIT, 1800), 0.001);
		assertNull(this.service.accessibility(TravelMode.WALK, null));
	}

	@Test
	void finalScoreCombinesFoodMatchAndAccessibility() {
		assertEquals(71.0, this.service.finalScore(80.0, 50.0), 0.001);
		assertNull(this.service.finalScore(null, 50.0));
		assertNull(this.service.finalScore(80.0, null));
	}

	@Test
	void modeScoresKeepMissingRoutesUnavailable() {
		FoodMatch foodMatch = new FoodMatch(88.5, 100.0, 100.0, 80.0, 50.0, List.of());
		Map<TravelMode, Integer> durations = new LinkedHashMap<>();
		durations.put(TravelMode.WALK, 900);
		durations.put(TravelMode.DRIVE, null);
		durations.put(TravelMode.TRANSIT, 1800);

		List<ModeScore> scores = this.service.modeScores(foodMatch, durations);

		assertEquals(List.of("WALK", "DRIVE", "TRANSIT"),
			scores.stream().map(ModeScore::mode).toList());
		assertEquals(50.0, scores.get(0).accessibilityScore(), 0.001);
		assertEquals(77.0, scores.get(0).finalScore(), 0.001);
		assertNull(scores.get(1).accessibilityScore());
		assertNull(scores.get(1).finalScore());
		assertEquals(50.0, scores.get(2).accessibilityScore(), 0.001);
		assertEquals(77.0, scores.get(2).finalScore(), 0.001);
		assertFalse(scores.isEmpty());
	}

	@Test
	void everyComponentScoreStaysWithinBounds() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("restaurant", List.of("restaurant"),
				// 6.0 is out of Google's 0-5 range: rejected, not clamped up.
				6.0, -50, 4, 0),
			new Preferences(null, 4, 1));

		assertNull(result.ratingScore());
		// Zero straight-line distance scores a perfect distance component,
		// still within 0-100.
		assertEquals(100.0, result.distanceScore(), 0.001);
		assertTrue(result.cuisineScore() == null || result.cuisineScore() <= 100.0);
		assertTrue(result.budgetScore() == null || result.budgetScore() >= 0.0);
	}

	@Test
	void outOfRangeRatingIsRejectedNotScored() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("restaurant", List.of("restaurant"), 5.7, 10, 2, 750),
			new Preferences(null, 2, 1500));

		assertNull(result.ratingScore());
		assertReason(result, "Rating unavailable, so rating fit is not scored.");
	}

	@Test
	void distanceBeyondTheRadiusScoresZeroNotNegative() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("restaurant", List.of("restaurant"), 4.0, 10, 2, 5000),
			new Preferences(null, 2, 1500));

		assertEquals(0.0, result.distanceScore(), 0.001);
		assertReason(result, "Straight-line distance is outside your 1.5 km search radius.");
	}

	@Test
	void broadCategoryCuisineScoresHalfNotFull() {
		FoodMatch result = this.service.foodMatch(
			// Provider only says "restaurant"; the user wants chinese_restaurant.
			new PlaceSignals("restaurant", List.of("restaurant"), 4.0, 10, 2, 750),
			new Preferences(List.of("chinese_restaurant"), 2, 1500));

		assertEquals(50.0, result.cuisineScore(), 0.001);
		assertReason(result, "Cuisine type is broad, so the exact cuisine is not confirmed.");
	}

	@Test
	void broadRestaurantRequestMatchesAllRestaurantTypes() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals("chinese_restaurant", List.of("chinese_restaurant"), 4.0, 10, 2, 750),
			new Preferences(List.of("restaurant"), 2, 1500));

		assertEquals(100.0, result.cuisineScore(), 0.001);
		assertReason(result, "Matches your restaurant search.");
	}

	@Test
	void unavailableTypesLeaveCuisineUnscored() {
		FoodMatch result = this.service.foodMatch(
			new PlaceSignals(null, null, 4.0, 10, 2, 750),
			new Preferences(List.of("malaysian_restaurant"), 2, 1500));

		assertNull(result.cuisineScore());
		assertReason(result, "Cuisine type unavailable, so cuisine fit is not scored.");
	}

	private static void assertReason(FoodMatch result, String expected) {
		assertTrue(result.reasons().contains(expected),
			"missing reason: " + expected + " in " + result.reasons());
	}

}
