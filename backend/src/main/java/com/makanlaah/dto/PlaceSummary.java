package com.makanlaah.dto;

import java.util.List;

/**
 * One place as shown in a results grid. Fields the provider did not return are
 * null, never zero or invented. {@code score} and {@code reasons} stay null
 * until the Phase 9 recommendation engine produces them.
 */
public record PlaceSummary(
		String placeId,
		String name,
		String category,
		String address,
		Double rating,
		Integer reviewCount,
		Integer priceLevel,
		Integer distanceMeters,
		Boolean openNow,
		String photoUrl,
		Double lat,
		Double lng,
		Double score,
		List<String> reasons) {
}
