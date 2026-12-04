package com.makanlaah.service;

import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.client.PlaceProvider.PlacePhoto;
import com.makanlaah.dto.PlaceDetailsResponse;
import com.makanlaah.dto.PlaceSummary;
import java.util.List;

/**
 * Maps provider details to the curated API shape exactly once, so discovery and
 * recommendation cannot drift apart.
 */
public final class PlaceMapper {

	private PlaceMapper() {
	}

	public static PlaceDetailsResponse details(PlaceDetail detail, Integer distanceMeters,
			Double score, List<String> reasons) {
		return details(detail, distanceMeters, score, reasons, null);
	}

	public static PlaceDetailsResponse details(PlaceDetail detail, Integer distanceMeters,
			Double score, List<String> reasons, Integer budget) {

		return new PlaceDetailsResponse(
			detail.placeId(),
			detail.name(),
			detail.category(),
			detail.address(),
			detail.rating(),
			detail.reviewCount(),
			detail.priceLevel(),
			distanceMeters,
			detail.openNow(),
			photoUrl(detail.photo()),
			detail.latitude(),
			detail.longitude(),
			score,
			reasons,
			detail.phoneNumber(),
			detail.website(),
			detail.mapsUrl(),
			detail.openingHours(),
			attributions(detail.photo()),
			budgetStatus(detail.priceLevel(), budget));
	}

	/**
	 * A backend proxy URL, so the Google key never reaches the browser. The
	 * browser fetches the image bytes from our own API; nothing is stored.
	 */
	public static String photoUrl(PlacePhoto photo) {
		if (photo == null || photo.photoName() == null) {
			return null;
		}
		return "/api/v1/places/photo/" + photo.photoName() + "?maxWidthPx=640";
	}

	public static List<PlaceDetailsResponse.PhotoAttribution> attributions(PlacePhoto photo) {
		if (photo == null || photo.authorAttributions() == null) {
			return List.of();
		}
		return photo.authorAttributions().stream()
			.map(attribution -> new PlaceDetailsResponse.PhotoAttribution(
				attribution.authorName(),
				attribution.authorUrl(),
				attribution.photoUri()))
			.toList();
	}

	/**
	 * Honest budget suitability from the Google price-level category.
	 *
	 * <p>Google price levels are broad affordability categories, not verified
	 * menu prices. A place at or below the requested level is reported as
	 * POSSIBLY_FITS ("might be affordable, not confirmed"), never as a
	 * guaranteed fit. A place above the level is ABOVE_BUDGET, and missing
	 * price data is PRICE_UNKNOWN. FITS_BUDGET is reserved for verified RM
	 * prices, which no current data source provides, so it is never returned
	 * today. When the user sets no budget, the status is null.</p>
	 */
	public static String budgetStatus(Integer priceLevel, Integer budget) {
		if (budget == null) {
			return null;
		}
		if (priceLevel == null || priceLevel < 0) {
			return PlaceSummary.PRICE_UNKNOWN;
		}
		if (priceLevel > budget) {
			return PlaceSummary.ABOVE_BUDGET;
		}
		return PlaceSummary.POSSIBLY_FITS;
	}

}
