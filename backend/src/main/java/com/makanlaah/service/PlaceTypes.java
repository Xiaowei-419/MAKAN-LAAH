package com.makanlaah.service;

import com.makanlaah.exception.ApiException;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.http.HttpStatus;

/**
 * Google Places (New) Table A food types MAKAN LAAH allows.
 *
 * <p>Only these values may be sent as {@code includedTypes}. Table B values are
 * response-only and would make Google reject the request, so unsupported
 * filters fail fast with a 400 instead of being silently dropped.</p>
 */
public final class PlaceTypes {

	/** Types the UI offers as an explicit food-type filter. */
	public static final Set<String> FOOD_TYPES = Set.of(
		"restaurant",
		"cafe",
		"bakery",
		"meal_takeaway",
		"fast_food_restaurant",
		"breakfast_restaurant",
		"malaysian_restaurant",
		"chinese_restaurant",
		"indian_restaurant",
		"seafood_restaurant",
		"vegetarian_restaurant",
		"dessert_shop");

	/** Used when no food type is chosen, so non-food places are not returned. */
	public static final List<String> DEFAULT_SEARCH_TYPES = List.of(
		"restaurant",
		"cafe",
		"bakery",
		"meal_takeaway",
		"fast_food_restaurant");

	private PlaceTypes() {
	}

	/**
	 * Validates and normalises user-selected food types for scoring.
	 *
	 * <p>Returns an empty list when no preference was given; the caller decides
	 * whether that means "use the default search types" or "no cuisine
	 * constraint".</p>
	 */
	public static List<String> normalizePreferences(List<String> requested) {
		if (requested == null || requested.isEmpty()) {
			return List.of();
		}

		Set<String> types = new LinkedHashSet<>();
		for (String value : requested) {
			if (value == null || value.isBlank()) {
				throw invalid("foodTypes must not contain blank values.");
			}
			String normalized = value.trim().toLowerCase(Locale.ROOT);
			if (!FOOD_TYPES.contains(normalized)) {
				throw invalid("foodTypes contains an unsupported place type.");
			}
			types.add(normalized);
		}
		return List.copyOf(types);
	}

	private static ApiException invalid(String message) {
		return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", message);
	}

}
