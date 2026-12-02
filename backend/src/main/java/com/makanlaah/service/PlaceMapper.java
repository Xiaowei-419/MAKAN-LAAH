package com.makanlaah.service;

import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.dto.PlaceDetailsResponse;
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
			// No backend photo proxy yet, so a photo URL would need the key in the
			// browser. Stay honest and omit it.
			null,
			detail.latitude(),
			detail.longitude(),
			score,
			reasons,
			detail.phoneNumber(),
			detail.website(),
			detail.mapsUrl(),
			detail.openingHours());
	}

}
