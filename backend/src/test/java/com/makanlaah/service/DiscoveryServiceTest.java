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
	void budgetFilterKeepsCheaperPlacesAndExcludesUnknownAndAboveBudget() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(
			candidate("exact", 2, true),
			candidate("cheaper", 1, true),
			candidate("above", 3, true),
			candidate("unknown-price", null, true));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		DiscoveryResponse response = service.discover(new DiscoveryRequest(
			new DiscoveryRequest.Origin(3.139, 101.6869), 1500, 2, null, true, null));

		assertEquals(2, response.count());
		assertEquals(List.of("cheaper", "exact"),
			response.results().stream().map(summary -> summary.placeId()).sorted().toList());
		// A cheaper category is not a confirmed fit, only a possible one.
		assertEquals("POSSIBLY_FITS", budgetStatusOf(response, "cheaper"));
		assertEquals("POSSIBLY_FITS", budgetStatusOf(response, "exact"));
	}

	@Test
	void noBudgetMeansNoBudgetStatus() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(candidate("any", 3, true));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		DiscoveryResponse response = service.nearby(3.139, 101.6869, null, null, null, false);

		assertNull(budgetStatusOf(response, "any"));
	}

	@Test
	void unknownPriceIsExcludedWhenABudgetIsSetAndReportedAsUnknown() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(candidate("unknown-price", null, true));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		DiscoveryResponse response = service.nearby(3.139, 101.6869, null, 1, null, false);

		// Unknown price is filtered out (never guessed into a budget bucket) …
		assertEquals(0, response.count());

		// … and the mapper reports PRICE_UNKNOWN honestly for it.
		assertEquals("PRICE_UNKNOWN", PlaceMapper.budgetStatus(null, 1));
	}

	@Test
	void aboveBudgetPriceIsExcludedAndReported() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(candidate("above", 3, true));
		DiscoveryService service = new DiscoveryService(provider, new RecommendationService());

		DiscoveryResponse response = service.nearby(3.139, 101.6869, null, 1, null, false);

		assertEquals(0, response.count());
		assertEquals("ABOVE_BUDGET", PlaceMapper.budgetStatus(3, 1));
		// At or below the budget level is only a possible fit, never confirmed.
		assertEquals("POSSIBLY_FITS", PlaceMapper.budgetStatus(1, 1));
	}

	@Test
	void openNowExcludesUnknownOpeningState() {
		FakeProvider provider = new FakeProvider();
		provider.candidates = List.of(
			candidate("known", 2, true),
			candidate("unknown-open", 2, null),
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
		provider.detail = detailOf(2);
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
		assertNull(details.budgetStatus());
	}

	private static String budgetStatusOf(DiscoveryResponse response, String placeId) {
		return response.results().stream()
			.filter(summary -> summary.placeId().equals(placeId))
			.findFirst().orElseThrow().budgetStatus();
	}

	private static PlaceDetail detailOf(Integer priceLevel) {
		return new PlaceDetail("ChIJ-1", "Example", "Jalan Example", "cafe",
			List.of("cafe", "restaurant"), 3.14, 101.69,
			4.2, 10, priceLevel, true, "03-1234 5678", "https://example.test",
			"https://maps.google.com/?cid=1", List.of("Monday: 9:00 AM - 5:00 PM"), null);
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
