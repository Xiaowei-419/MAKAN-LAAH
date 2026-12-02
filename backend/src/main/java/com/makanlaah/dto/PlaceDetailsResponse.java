package com.makanlaah.dto;

import java.util.List;

/**
 * Curated details for one place. The shape is flat so the existing frontend
 * details page can render it directly. Distance is null because the page does
 * not send an origin; the Phase 8 route comparison supplies travel figures.
 */
public record PlaceDetailsResponse(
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
		List<String> reasons,
		String phoneNumber,
		String website,
		String mapsUrl,
		List<String> openingHours) {
}
