package com.makanlaah.dto;

import java.util.List;

/**
 * Curated details for one place. The shape is flat so the existing frontend
 * details page can render it directly. Distance is null because the page does
 * not send an origin; the Phase 8 route comparison supplies travel figures.
 *
 * <p>{@code photoUrl} points at the backend photo proxy, never at Google
 * directly, so the API key stays server-side. {@code photoAttributions} carries
 * the author credits Google requires wherever the photo is displayed.
 * {@code budgetStatus} is null when no budget preference was supplied.</p>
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
		List<PhotoAttribution> photoAttributions,
		String budgetStatus) {

	/**
	 * Honest budget suitability; see {@link PlaceSummary} for the contract.
	 * Google price levels are categories, so only POSSIBLY_FITS (never
	 * FITS_BUDGET) can be derived from them.
	 */
	public static final String FITS_BUDGET = "FITS_BUDGET";
	public static final String POSSIBLY_FITS = "POSSIBLY_FITS";
	public static final String PRICE_UNKNOWN = "PRICE_UNKNOWN";
	public static final String ABOVE_BUDGET = "ABOVE_BUDGET";

	/** Google Places photo author attribution. */
	public record PhotoAttribution(
			String authorName,
			String authorUrl,
			String photoUri) {
	}
}
