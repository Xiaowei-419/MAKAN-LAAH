package com.makanlaah.service.recommendation;

import com.makanlaah.client.RouteProvider.TravelMode;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import org.springframework.stereotype.Service;

/**
 * Deterministic, explainable recommendation scoring.
 *
 * <p>Every component is normalised to 0-100 and comes from real data only:
 * cuisine and budget from the user's stated preferences, rating and review
 * count from the place provider, and straight-line distance from the origin.
 * Route accessibility uses the real route duration returned by the provider.</p>
 *
 * <p>Missing inputs are never guessed. A missing component is removed from the
 * FoodMatch weighted average and its weights are renormalised over the known
 * components. At least two informative signals are required before a score is
 * shown, so "no preference" defaults cannot produce a perfect score by
 * themselves.</p>
 */
@Service
public class RecommendationService {

	public record PlaceSignals(
			String category,
			List<String> types,
			Double rating,
			Integer reviewCount,
			Integer priceLevel,
			Integer straightLineDistanceMeters) {
	}

	public record Preferences(
			List<String> foodTypes,
			Integer budget,
			Integer radiusMeters) {
	}

	/** Component scores and the human-readable reasons behind them. */
	public record FoodMatch(
			Double score,
			Double cuisineScore,
			Double budgetScore,
			Double ratingScore,
			Double distanceScore,
			List<String> reasons) {
	}

	/** Accessibility and final score for one travel mode. */
	public record ModeScore(
			String mode,
			Double accessibilityScore,
			Double finalScore) {
	}

	private record Component(boolean known, boolean informative, double score) {

		static Component unknown() {
			return new Component(false, false, 0.0);
		}

		static Component defaultMatch() {
			return new Component(true, false, 100.0);
		}

		static Component informative(double score) {
			return new Component(true, true, score);
		}

	}

	public FoodMatch foodMatch(PlaceSignals place, Preferences preferences) {
		PlaceSignals signals = place == null
			? new PlaceSignals(null, null, null, null, null, null)
			: place;
		Preferences prefs = preferences == null
			? new Preferences(null, null, null)
			: preferences;

		List<String> reasons = new ArrayList<>();
		Component cuisine = cuisine(signals, prefs, reasons);
		Component budget = budget(signals.priceLevel(), prefs.budget(), reasons);
		Component rating = rating(signals.rating(), signals.reviewCount(), reasons);
		Component distance = distance(signals.straightLineDistanceMeters(),
			prefs.radiusMeters(), reasons);

		List<Component> components = List.of(cuisine, budget, rating, distance);
		double[] weights = {
			RecommendationWeights.CUISINE,
			RecommendationWeights.BUDGET,
			RecommendationWeights.RATING,
			RecommendationWeights.DISTANCE
		};

		double totalWeight = 0.0;
		double weighted = 0.0;
		int informativeCount = 0;

		for (int index = 0; index < components.size(); index++) {
			Component component = components.get(index);
			if (component.known()) {
				totalWeight += weights[index];
				weighted += weights[index] * component.score();
			}
			if (component.informative()) {
				informativeCount++;
			}
		}

		Double score = null;
		boolean hasQualitySignal = rating.known() || distance.known();
		if (informativeCount >= RecommendationWeights.MIN_FOOD_MATCH_COMPONENTS
				&& hasQualitySignal && totalWeight > 0.0) {
			score = round1(weighted / totalWeight);
		}
		else if (informativeCount > 0) {
			reasons.add("Not enough real data to show a food-match score.");
		}
		else {
			reasons.add("Not enough real data to score this place.");
		}

		return new FoodMatch(
			score,
			value(cuisine),
			value(budget),
			value(rating),
			value(distance),
			List.copyOf(reasons));
	}

	/**
	 * {@code 100 x (1 - duration / target)}, clamped to 0-100. A missing
	 * duration returns {@code null}; it is never replaced with a guess.
	 */
	public Double accessibility(TravelMode mode, Integer durationSeconds) {
		if (mode == null || durationSeconds == null || durationSeconds < 0) {
			return null;
		}
		Integer target = RecommendationWeights.TARGET_DURATION_SECONDS.get(mode);
		if (target == null || target <= 0) {
			return null;
		}
		double value = 100.0 * (1.0 - (double) durationSeconds / target);
		return round1(clamp(value));
	}

	/**
	 * Final score for one mode; {@code null} when either input is unavailable.
	 *
	 * <p>The components are already rounded to one decimal, so decimal
	 * arithmetic is used here. That keeps a documented result like
	 * {@code 0.70 x 88.5 + 0.30 x 50.0 = 76.95} rounding predictably to
	 * {@code 77.0} instead of a binary floating-point {@code 76.9}.</p>
	 */
	public Double finalScore(Double foodMatch, Double accessibility) {
		if (foodMatch == null || accessibility == null) {
			return null;
		}
		BigDecimal value = BigDecimal.valueOf(RecommendationWeights.FOOD_MATCH)
			.multiply(BigDecimal.valueOf(foodMatch))
			.add(BigDecimal.valueOf(RecommendationWeights.ACCESSIBILITY)
				.multiply(BigDecimal.valueOf(accessibility)));
		return clamp(BigDecimal.valueOf(100.0).min(value).max(BigDecimal.ZERO)
			.setScale(1, RoundingMode.HALF_UP).doubleValue());
	}

	public List<ModeScore> modeScores(FoodMatch foodMatch, Map<TravelMode, Integer> durations) {
		if (durations == null || durations.isEmpty()) {
			return List.of();
		}

		Double foodMatchScore = foodMatch == null ? null : foodMatch.score();
		return durations.entrySet().stream()
			.map(entry -> {
				Double accessibility = accessibility(entry.getKey(), entry.getValue());
				return new ModeScore(entry.getKey().name(), accessibility,
					finalScore(foodMatchScore, accessibility));
			})
			.toList();
	}

	private static Component cuisine(PlaceSignals place, Preferences preferences,
			List<String> reasons) {

		List<String> requested = normalize(preferences.foodTypes());
		if (requested.isEmpty()) {
			reasons.add("No cuisine preference set.");
			return Component.defaultMatch();
		}

		Set<String> available = new HashSet<>(normalize(place.types()));
		String category = normalizeType(place.category());
		if (category != null) {
			available.add(category);
		}

		if (available.isEmpty()) {
			reasons.add("Cuisine type unavailable, so cuisine fit is not scored.");
			return Component.unknown();
		}

		if (requested.stream().anyMatch(available::contains)) {
			reasons.add("Matches your " + cuisineLabel(requested) + " search.");
			return Component.informative(100.0);
		}

		// "restaurant" is a broad request that includes every *_restaurant type.
		if (requested.contains("restaurant")
				&& available.stream().anyMatch(type -> type.equals("restaurant")
					|| type.endsWith("_restaurant"))) {
			reasons.add("Matches your restaurant search.");
			return Component.informative(100.0);
		}

		// A broad provider category cannot confirm a specific cuisine request.
		if (available.contains("restaurant")
				&& requested.stream().anyMatch(type -> type.endsWith("_restaurant"))) {
			reasons.add("Cuisine type is broad, so the exact cuisine is not confirmed.");
			return Component.informative(50.0);
		}

		reasons.add("Cuisine type does not match your filter.");
		return Component.informative(0.0);
	}

	private static Component budget(Integer priceLevel, Integer budget, List<String> reasons) {
		if (budget == null) {
			reasons.add("No budget preference set.");
			return Component.defaultMatch();
		}

		if (priceLevel == null || priceLevel < 0) {
			// Never claim a price fit when the provider did not report one.
			reasons.add("Price unknown — budget fit is not scored.");
			return Component.unknown();
		}

		if (priceLevel == budget) {
			reasons.add("Possibly fits your " + budgetLabel(budget)
				+ " budget (Google price level " + priceLevel
				+ " is a category, not a confirmed menu price — check the menu).");
			return Component.informative(100.0);
		}

		if (priceLevel < budget) {
			reasons.add("Possibly fits — cheaper category than your " + budgetLabel(budget)
				+ " budget (Google price level " + priceLevel + ").");
			return Component.informative(50.0);
		}

		reasons.add("Above your " + budgetLabel(budget) + " budget (Google price level "
			+ priceLevel + ").");
		return Component.informative(0.0);
	}

	private static Component rating(Double rating, Integer reviewCount, List<String> reasons) {
		if (rating == null || !Double.isFinite(rating) || rating < 0.0 || rating > 5.0) {
			reasons.add("Rating unavailable, so rating fit is not scored.");
			return Component.unknown();
		}

		double score = clamp(rating / 5.0 * 100.0);
		String text = "Rated " + oneDecimal(rating) + "/5";
		if (reviewCount != null && reviewCount >= 0) {
			text += " from " + reviewCount + " reviews";
		}
		reasons.add(text + ".");
		return Component.informative(score);
	}

	private static Component distance(Integer distanceMeters, Integer radiusMeters,
			List<String> reasons) {

		if (distanceMeters == null || distanceMeters < 0) {
			reasons.add("Distance unavailable, so distance fit is not scored.");
			return Component.unknown();
		}

		int target = radiusMeters != null && radiusMeters > 0
			? radiusMeters
			: RecommendationWeights.DEFAULT_DISTANCE_TARGET_METERS;
		double score = clamp(100.0 * (1.0 - (double) distanceMeters / target));

		reasons.add(formatDistance(distanceMeters) + " away in a straight line.");
		if (distanceMeters > target) {
			reasons.add("Straight-line distance is outside your " + formatDistance(target)
				+ " search radius.");
		}
		return Component.informative(score);
	}

	/**
	 * Only real, informative signals are exposed as component scores. Neutral
	 * defaults still participate in the weighted average, but showing them as
	 * 100/100 would imply the user set a preference they did not set.
	 */
	private static Double value(Component component) {
		return component.informative() ? component.score() : null;
	}

	private static List<String> normalize(List<String> values) {
		if (values == null) {
			return List.of();
		}
		return values.stream()
			.filter(Objects::nonNull)
			.map(value -> value.trim().toLowerCase(Locale.ROOT))
			.filter(value -> !value.isEmpty())
			.distinct()
			.toList();
	}

	private static String normalizeType(String value) {
		if (value == null) {
			return null;
		}
		String normalized = value.trim().toLowerCase(Locale.ROOT);
		return normalized.isEmpty() ? null : normalized;
	}

	private static String cuisineLabel(List<String> types) {
		return String.join(" / ", types.stream().map(type -> type.replace('_', ' ')).toList());
	}

	private static String budgetLabel(int budget) {
		return switch (budget) {
			case 1 -> "inexpensive";
			case 2 -> "moderate";
			case 3 -> "expensive";
			case 4 -> "very expensive";
			default -> "level " + budget;
		};
	}

	private static String formatDistance(int meters) {
		if (meters < 1000) {
			return meters + " m";
		}
		return oneDecimal(meters / 1000.0) + " km";
	}

	private static String oneDecimal(double value) {
		return String.format(Locale.ROOT, "%.1f", value);
	}

	private static double clamp(double value) {
		return Math.max(0.0, Math.min(100.0, value));
	}

	private static double round1(double value) {
		return Math.round(value * 10.0) / 10.0;
	}

}
