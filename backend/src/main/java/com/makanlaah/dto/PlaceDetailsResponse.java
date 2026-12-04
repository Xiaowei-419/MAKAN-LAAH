package com.makanlaah.dto;

import java.util.List;

/**
 * Curated details for one place. The shape is flat so the existing frontend
 * details page can render it directly. Distance is null because the page does
 * not send an origin; the Phase 8 route comparison supplies travel figures.
 *
 * <p>{@code photoUrl} points at the backend photo proxy, never at Google
 * directly, so the API key stays server-side. {@code photoAttributions} carries
 * the author credits Google requires wherever the photo is displayed.</p>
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
		List<String> openingHours,
		List<PhotoAttribution> photoAttributions) {

	/** Google Places photo author attribution. */
	public record PhotoAttribution(
			String authorName,
			String authorUrl,
			String photoUri) {
	}
}
