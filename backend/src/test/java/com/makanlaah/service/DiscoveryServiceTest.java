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
		DiscoveryService service = new DiscoveryService(provider);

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
		DiscoveryService service = new DiscoveryService(provider);

		DiscoveryResponse response = service.nearby(3.139, 101.6869, null, null, null, false);

		assertEquals(List.of("near", "far"),
			response.results().stream().map(summary -> summary.placeId()).toList());
		assertEquals(0, response.results().get(0).distanceMeters());

		int farDistance = response.results().get(1).distanceMeters();
		// 0.001 degrees of latitude is roughly 111 m.
		assertTrue(farDistance >= 105 && farDistance <= 115, "unexpected distance " + farDistance);
	}

	@Test
	void noFoodTypeUsesTheFoodDefaultsNotEveryPlaceType() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider);

		service.nearby(3.139, 101.6869, null, null, null, false);

		assertTrue(provider.lastTypes.contains("restaurant"));
		assertTrue(provider.lastTypes.contains("cafe"));
		assertTrue(provider.lastTypes.stream().noneMatch(type -> type.equals("lodging")));
	}

	@Test
	void aChosenCategoryIsSentToTheProvider() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider);

		service.nearby(3.139, 101.6869, 1000, null, "cafe", false);

		assertEquals(Set.of("cafe"), provider.lastTypes);
		assertEquals(1000, provider.lastRadius);
	}

	@Test
	void unsupportedCategoryIsRejectedBeforeCallingTheProvider() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider);

		ApiException exception = assertThrows(ApiException.class,
			() -> service.nearby(3.139, 101.6869, null, null, "mamak", false));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
		assertEquals("INVALID_REQUEST", exception.code());
		assertNull(provider.lastTypes);
	}

	@Test
	void invalidCoordinatesAreRejected() {
		FakeProvider provider = new FakeProvider();
		DiscoveryService service = new DiscoveryService(provider);

		ApiException exception = assertThrows(ApiException.class,
			() -> service.nearby(91, 101.6869, null, null, null, false));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
	}

	@Test
	void detailsStayFlatAndDoNotInventScoreOrDistance() {
		FakeProvider provider = new FakeProvider();
		provider.detail = new PlaceDetail("ChIJ-1", "Example", "Jalan Example", "cafe", 3.14, 101.69,
			4.2, 10, 2, true, "03-1234 5678", "https://example.test",
			"https://maps.google.com/?cid=1", List.of("Monday: 9:00 AM - 5:00 PM"));
		DiscoveryService service = new DiscoveryService(provider);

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

	private static PlaceCandidate candidate(String id, Integer priceLevel, Boolean openNow) {
		return new PlaceCandidate(id, id, "Address", "restaurant", 3.139, 101.6869,
			4.0, 10, priceLevel, openNow);
	}

	private static PlaceCandidate candidateAt(String id, double lat, double lng) {
		return new PlaceCandidate(id, id, "Address", "restaurant", lat, lng,
			4.0, 10, 2, true);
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

	}

}
