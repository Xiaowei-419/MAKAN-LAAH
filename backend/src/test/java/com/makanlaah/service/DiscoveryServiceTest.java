package com.makanlaah.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.makanlaah.client.PlaceProvider;
import com.makanlaah.client.PlaceProvider.PlaceCandidate;
import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.dto.DiscoveryRequest;
import com.makanlaah.dto.DiscoveryResponse;
import com.makanlaah.dto.PlaceDetailsResponse;
import com.makanlaah.exception.ApiException;
import com.makanlaah.service.recommendation.RecommendationService;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class DiscoveryServiceTest {

	@Test
	void budgetAndOpenNowExcludePlacesWithUnknownValues() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(
			candidate("known", 2, true),
			candidate("unknown-open", 2, null),
			candidate("unknown-price", null, true),
			candidate("closed", 2, false));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		DiscoveryResponse response = service.discover(new DiscoveryRequest(
			new DiscoveryRequest.Origin(3.139, 101.6869), 1500, 2, null, true, null));

		assertEquals(1, response.count());
		assertEquals("known", response.results().get(0).placeId());
	}

	@Test
	void distanceIsComputedFromTheOriginAndResultsAreNearestFirst() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(
			candidateAt("far", 3.140, 101.6869),
			candidateAt("near", 3.139, 101.6869));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		DiscoveryResponse response = service.nearby(3.139, 101.6869, null, null, null, false);

		assertEquals(List.of("near", "far"),
			response.results().stream().map(summary -> summary.placeId()).toList());
		assertEquals(0, response.results().get(0).distanceMeters());

		int farDistance = response.results().get(1).distanceMeters();
		// 0.001 degrees of latitude is roughly 111 m.
		assertTrue(farDistance >= 105 && farDistance <= 115, "unexpected distance " + farDistance);

		assertTrue(response.results().get(0).score() > response.results().get(1).score());
		assertTrue(response.results().get(0).reasons().stream()
			.anyMatch(reason -> reason.contains("straight line")));
	}

	@Test
	void aFartherPlaceWithABetterRatingCanOutrankANearerOne() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(
			candidateAtWithRating("near-low", 3.139, 101.6869, 1.0),
			candidateAtWithRating("far-high", 3.1435, 101.6869, 5.0));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		DiscoveryResponse response = service.nearby(3.139, 101.6869, null, null, null, false);

		assertEquals("far-high", response.results().get(0).placeId());
	}

	@Test
	void noFoodTypeUsesTheFoodDefaultsNotEveryPlaceType() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		service.nearby(3.139, 101.6869, null, null, null, false);

		assertTrue(provider.lastTypes.contains("restaurant"));
		assertTrue(provider.lastTypes.contains("cafe"));
		assertTrue(provider.lastTypes.stream().noneMatch(type -> type.equals("lodging")));
	}

	@Test
	void aChosenCategoryIsSentToTheProvider() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		service.nearby(3.139, 101.6869, 1000, null, "cafe", false);

		assertEquals(Set.of("cafe"), provider.lastTypes);
		assertEquals(1000, provider.lastRadius);
	}

	@Test
	void unsupportedCategoryIsRejectedBeforeCallingTheProvider() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		ApiException exception = assertThrows(ApiException.class,
			() -> service.nearby(3.139, 101.6869, null, null, "mamak", false));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
		assertEquals("INVALID_REQUEST", exception.code());
		assertNull(provider.lastTypes);
	}

	@Test
	void invalidCoordinatesAreRejected() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		ApiException exception = assertThrows(ApiException.class,
			() -> service.nearby(91, 101.6869, null, null, null, false));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
	}

	@Test
	void detailsStayFlatAndDoNotInventScoreOrDistance() {
		FakeProvider provider = new FakeProvider();
		provider.detail = new PlaceDetail("ChIJ-1", "Example", "Jalan Example", "cafe",
			List.of("cafe", "restaurant"), 3.14, 101.69,
			4.2, 10, 2, true, "03-1234 5678", "https://example.test",
			"https://maps.google.com/?cid=1", List.of("Monday: 9:00 AM - 5:00 PM"), null);
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		PlaceDetailsResponse details = service.details("ChIJ-1");

		assertEquals("ChIJ-1", details.placeId());
		assertEquals("cafe", details.category());
		assertEquals(2, details.priceLevel());
		assertEquals(Boolean.TRUE, details.openNow());
		assertEquals("03-1234 5678", details.phoneNumber());
		assertEquals("https://example.test", details.website());
		assertNull(details.distanceMeters());
		assertNull(details.score());
		assertNull(details.reasons());
		assertNull(details.photoUrl());
		assertEquals(1, details.openingHours().size());
	}

	@Test
	void aPhotoBecomesAProxyUrlWithAttributions() {
		FakeProvider provider = new FakeProvider();
		provider.detail = new PlaceDetail("ChIJ-1", "Example", "Jalan Example", "cafe",
			List.of("cafe", "restaurant"), 3.14, 101.69,
			4.2, 10, 2, true, null, null, null, null,
			new PlaceProvider.PlacePhoto("places/ChIJ-1/photos/AbCdEf-123",
				List.of(new PlaceProvider.PhotoAttribution("A Photographer",
					"https://maps.google.com/u/0/contrib/123", null))));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		PlaceDetailsResponse details = service.details("ChIJ-1");

		assertEquals("/api/v1/places/photo/places/ChIJ-1/photos/AbCdEf-123?maxWidthPx=640",
			details.photoUrl());
		assertEquals(1, details.photoAttributions().size());
		assertEquals("A Photographer", details.photoAttributions().get(0).authorName());
	}

	@Test
	void aPlaceWithoutPhotoKeepsNullUrlAndEmptyAttributions() {
		FakeProvider provider = new FakeProvider();
		provider.detail = new PlaceDetail("ChIJ-2", "Example", "Jalan Example", "cafe",
			List.of("cafe", "restaurant"), 3.14, 101.69,
			4.2, 10, 2, true, null, null, null, null, null);
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		PlaceDetailsResponse details = service.details("ChIJ-2");

		assertNull(details.photoUrl());
		assertTrue(details.photoAttributions().isEmpty());
	}

	private static PlaceCandidate candidate(String id, Integer priceLevel, Boolean openNow) {
		return new PlaceCandidate(id, id, "Address", "restaurant", List.of("restaurant"),
			3.139, 101.6869, 4.0, 10, priceLevel, openNow, null);
	}

	private static PlaceCandidate candidateAt(String id, double lat, double lng) {
		return new PlaceCandidate(id, id, "Address", "restaurant", List.of("restaurant"),
			lat, lng, 4.0, 10, 2, true, null);
	}

	private static PlaceCandidate candidateAtWithRating(String id, double lat, double lng,
			double rating) {
		return new PlaceCandidate(id, id, "Address", "restaurant", List.of("restaurant"),
			lat, lng, rating, 100, 2, true, null);
	}

	private static final class FakeProvider implements PlaceProvider {

		private List<PlaceCandidate> candidates = List.of();
		private PlaceDetail detail;
		private Set<String> lastTypes;
		private int lastRadius;

		@Override
		public List<PlaceCandidate> searchNearby(double latitude, double longitude, int radiusMeters,
				Set<String> includedTypes) {
			this.lastTypes = includedTypes;
			this.lastRadius = radiusMeters;
			return this.candidates;
		}

		@Override
		public PlaceDetail placeDetails(String placeId) {
			return this.detail;
		}

		@Override
		public org.springframework.http.ResponseEntity<byte[]> photoMedia(String photoName,
				int maxWidthPx) {
			return org.springframework.http.ResponseEntity.ok().body(new byte[] {1, 2, 3});
		}

	}

}
