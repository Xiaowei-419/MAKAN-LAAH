package com.makanlaah.service;

import java.util.List;
import java.util.Set;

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

}
