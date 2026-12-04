package com.makanlaah.service;

import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.client.PlaceProvider.PlacePhoto;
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
			photoUrl(detail.photo()),
			detail.latitude(),
			detail.longitude(),
			score,
			reasons,
			detail.phoneNumber(),
			detail.website(),
			detail.mapsUrl(),
			detail.openingHours(),
			attributions(detail.photo()));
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

}
