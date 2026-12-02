package com.makanlaah.client;

import java.util.List;
import java.util.Set;

/**
 * The place data the discovery service needs, independent of the provider.
 *
 * <p>Keeping this narrow interface makes the discovery rules (budget, open-now,
 * distance, sorting) testable without HTTP and lets a different provider be
 * added later without touching the service.</p>
 */
public interface PlaceProvider {

	/**
	 * Find nearby food places. {@code includedTypes} must contain valid Google
	 * Places (New) Table A types; the service owns that validation.
	 */
	List<PlaceCandidate> searchNearby(double latitude, double longitude, int radiusMeters,
			Set<String> includedTypes);

	/** Curated details for one place. */
	PlaceDetail placeDetails(String placeId);

	/** A nearby-search result with only the fields MAKAN LAAH displays. */
	record PlaceCandidate(
			String placeId,
			String name,
			String address,
			String category,
			List<String> types,
			Double latitude,
			Double longitude,
			Double rating,
			Integer reviewCount,
			Integer priceLevel,
			Boolean openNow) {
	}

	/** A details result. Distance and score are added by the service later. */
	record PlaceDetail(
			String placeId,
			String name,
			String address,
			String category,
			List<String> types,
			Double latitude,
			Double longitude,
			Double rating,
			Integer reviewCount,
			Integer priceLevel,
			Boolean openNow,
			String phoneNumber,
			String website,
			String mapsUrl,
			List<String> openingHours) {
	}

}
