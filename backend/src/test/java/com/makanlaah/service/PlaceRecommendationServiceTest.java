package com.makanlaah.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.makanlaah.client.PlaceProvider;
import com.makanlaah.client.PlaceProvider.PlaceCandidate;
import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.client.RouteProvider;
import com.makanlaah.client.RouteProvider.RouteLeg;
import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.dto.PlaceRecommendationResponse;
import com.makanlaah.dto.PlaceRecommendationResponse.ModeScore;
import com.makanlaah.dto.RecommendationRequest;
import com.makanlaah.exception.ApiException;
import com.makanlaah.exception.RouteProviderException;
import com.makanlaah.service.recommendation.RecommendationService;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class PlaceRecommendationServiceTest {

	private static final double LAT = 3.1578451;
	private static final double LNG = 101.7123602;

	@Test
	void combinesRealPlaceDataWithRealRouteDurations() {
		FakePlaceProvider places = new FakePlaceProvider(detail(2));
		FakeRouteProvider routes = new FakeRouteProvider();
		routes.legs.put(TravelMode.WALK, new RouteLeg(900, 1200));
		routes.legs.put(TravelMode.DRIVE, new RouteLeg(1200, 5000));
		PlaceRecommendationService service = service(places, routes);

		PlaceRecommendationResponse response = service.recommend(request(
			preferences(2, List.of("malaysian_restaurant")),
			List.of("WALK", "DRIVE", "TRANSIT")));

		assertEquals("ChIJ-1", response.place().placeId());
		// 0.001 degrees offset: about 157 m straight line.
		assertEquals(157, response.place().distanceMeters());
		assertEquals(94.4, response.place().score(), 0.001);
		assertEquals(94.4, response.recommendation().foodMatchScore(), 0.001);
		assertEquals(100.0, response.recommendation().components().cuisine(), 0.001);
		assertEquals(100.0, response.recommendation().components().budget(), 0.001);
		assertEquals(80.0, response.recommendation().components().rating(), 0.001);
		// 157 m of a 1500 m radius: 89.5 distance component.
		assertEquals(89.533, response.recommendation().components().distance(), 0.001);

		assertEquals(3, response.routes().size());
		assertEquals("WALK", response.routes().get(0).mode());
		assertTrue(response.routes().get(0).available());
		assertEquals(900, response.routes().get(0).durationSeconds());
		assertTrue(response.routes().get(1).available());
		assertEquals(false, response.routes().get(2).available());
		assertEquals("No transit route found.", response.routes().get(2).message());

		Map<String, ModeScore> finalScores = byMode(response);
		assertEquals(50.0, finalScores.get("WALK").accessibilityScore(), 0.001);
		assertEquals(81.1, finalScores.get("WALK").finalScore(), 0.001);
		assertEquals(81.1, finalScores.get("DRIVE").finalScore(), 0.001);
		assertNull(finalScores.get("TRANSIT").finalScore());

		assertTrue(response.recommendation().reasons().stream()
			.anyMatch(reason -> reason.contains("15 min walking route")));
		assertTrue(response.recommendation().reasons().stream()
			.anyMatch(reason -> reason.contains("No transit route found")));
	}

	@Test
	void unknownPriceNeverClaimsABudgetFit() {
		FakePlaceProvider places = new FakePlaceProvider(detail(null));
		FakeRouteProvider routes = new FakeRouteProvider();
		PlaceRecommendationService service = service(places, routes);

		PlaceRecommendationResponse response = service.recommend(request(
			preferences(2, List.of("malaysian_restaurant")),
			List.of("WALK")));

		assertNull(response.recommendation().components().budget());
		assertTrue(response.recommendation().reasons().stream()
			.anyMatch(reason -> reason.contains("Price unknown")));
		assertTrue(response.recommendation().reasons().stream()
			.noneMatch(reason -> reason.startsWith("Fits your")));
	}

	@Test
	void routeProviderFailureDegradesPerModeInsteadOfFailingThePlace() {
		FakePlaceProvider places = new FakePlaceProvider(detail(2));
		FakeRouteProvider routes = new FakeRouteProvider();
		routes.failure = new RouteProviderException();
		PlaceRecommendationService service = service(places, routes);

		PlaceRecommendationResponse response = service.recommend(request(
			preferences(2, List.of("malaysian_restaurant")),
			List.of("WALK", "DRIVE", "TRANSIT")));

		assertEquals(94.4, response.recommendation().foodMatchScore(), 0.001);
		assertEquals(3, response.routes().size());
		response.routes().forEach(route -> {
			assertEquals(false, route.available());
			assertNull(route.durationSeconds());
		});
		response.recommendation().finalScores()
			.forEach(score -> assertNull(score.finalScore()));
		assertTrue(response.recommendation().reasons().stream()
			.anyMatch(reason -> reason.contains("route provider is unavailable")));
	}

	@Test
	void noOriginLeavesTravelScoresUnavailable() {
		FakePlaceProvider places = new FakePlaceProvider(detail(2));
		FakeRouteProvider routes = new FakeRouteProvider();
		PlaceRecommendationService service = service(places, routes);

		PlaceRecommendationResponse response = service.recommend(new RecommendationRequest(
			"ChIJ-1", null, preferences(2, List.of("malaysian_restaurant")),
			List.of("WALK", "DRIVE", "TRANSIT")));

		assertNull(response.place().distanceMeters());
		assertEquals(95.3, response.recommendation().foodMatchScore(), 0.001);
		assertEquals(3, response.routes().size());
		response.routes().forEach(route -> {
			assertEquals(false, route.available());
			assertEquals("Add a starting point to compare journeys.", route.message());
		});
		response.recommendation().finalScores()
			.forEach(score -> assertNull(score.finalScore()));
		assertTrue(routes.calls.isEmpty());
	}

	@Test
	void missingPlaceCoordinatesDoNotProduceAFakeRoute() {
		FakePlaceProvider places = new FakePlaceProvider(detailWithoutCoordinates());
		FakeRouteProvider routes = new FakeRouteProvider();
		PlaceRecommendationService service = service(places, routes);

		PlaceRecommendationResponse response = service.recommend(request(
			preferences(2, List.of("malaysian_restaurant")),
			List.of("WALK")));

		assertNull(response.place().distanceMeters());
		assertEquals(1, response.routes().size());
		assertEquals(false, response.routes().get(0).available());
		assertEquals("This place has no coordinates, so a route cannot be computed.",
			response.routes().get(0).message());
		assertNull(response.recommendation().finalScores().get(0).finalScore());
		assertTrue(routes.calls.isEmpty());
	}

	@Test
	void beingAlreadyAtThePlaceSkipsRouteComputation() {
		FakePlaceProvider places = new FakePlaceProvider(detail(2));
		FakeRouteProvider routes = new FakeRouteProvider();
		PlaceRecommendationService service = service(places, routes);

		PlaceRecommendationResponse response = service.recommend(new RecommendationRequest(
			"ChIJ-1",
			new RecommendationRequest.Origin(LAT, LNG),
			preferences(2, List.of("malaysian_restaurant")),
			List.of("WALK", "DRIVE", "TRANSIT")));

		assertEquals(3, response.routes().size());
		response.routes().forEach(route -> {
			assertEquals(false, route.available());
			assertEquals("You are already at this place.", route.message());
		});
		// No provider calls were billed for a zero-journey request.
		assertTrue(routes.calls.isEmpty());
		assertTrue(response.recommendation().reasons().stream()
			.anyMatch(reason -> reason.contains("already at this place")));
	}

	@Test
	void unsupportedFoodTypeIsRejectedBeforeTheProvider() {
		FakePlaceProvider places = new FakePlaceProvider(detail(2));
		FakeRouteProvider routes = new FakeRouteProvider();
		PlaceRecommendationService service = service(places, routes);

		ApiException exception = assertThrows(ApiException.class,
			() -> service.recommend(request(
				preferences(2, List.of("mamak")), List.of("WALK"))));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
		assertEquals(0, places.calls);
	}

	@Test
	void unsupportedModeIsRejectedBeforeTheProvider() {
		FakePlaceProvider places = new FakePlaceProvider(detail(2));
		FakeRouteProvider routes = new FakeRouteProvider();
		PlaceRecommendationService service = service(places, routes);

		ApiException exception = assertThrows(ApiException.class,
			() -> service.recommend(request(
				preferences(2, List.of("malaysian_restaurant")), List.of("FLY"))));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
		assertEquals(0, places.calls);
	}

	private static PlaceRecommendationService service(FakePlaceProvider places,
			FakeRouteProvider routes) {
		return new PlaceRecommendationService(places, routes, new RecommendationService());
	}

	private static RecommendationRequest request(
			RecommendationRequest.Preferences preferences, List<String> modes) {
		return new RecommendationRequest(
			"ChIJ-1",
			// A distinct origin so the same-point guard does not skip routing.
			new RecommendationRequest.Origin(LAT + 0.001, LNG + 0.001),
			preferences,
			modes);
	}

	private static RecommendationRequest.Preferences preferences(int budget,
			List<String> foodTypes) {
		return new RecommendationRequest.Preferences(budget, foodTypes, 1500);
	}

	private static Map<String, ModeScore> byMode(PlaceRecommendationResponse response) {
		Map<String, ModeScore> scores = new java.util.HashMap<>();
		response.recommendation().finalScores().forEach(score -> scores.put(score.mode(), score));
		return scores;
	}

	private static PlaceDetail detail(Integer priceLevel) {
		return new PlaceDetail("ChIJ-1", "Example Nasi Kandar", "1 Jalan Example",
			"malaysian_restaurant", List.of("malaysian_restaurant", "restaurant"),
			LAT, LNG, 4.0, 167, priceLevel, true,
			"03-1234 5678", "https://example.test", "https://maps.google.com/?cid=1",
			List.of("Monday: 10:00 AM - 10:00 PM"), null);
	}

	private static PlaceDetail detailWithoutCoordinates() {
		return new PlaceDetail("ChIJ-1", "Example Nasi Kandar", "1 Jalan Example",
			"malaysian_restaurant", List.of("malaysian_restaurant", "restaurant"),
			null, null, 4.0, 167, 2, true,
			"03-1234 5678", "https://example.test", "https://maps.google.com/?cid=1",
			List.of("Monday: 10:00 AM - 10:00 PM"), null);
	}

	private static final class FakePlaceProvider implements PlaceProvider {

		private final PlaceDetail detail;
		private int calls;

		private FakePlaceProvider(PlaceDetail detail) {
			this.detail = detail;
		}

		@Override
		public List<PlaceCandidate> searchNearby(double latitude, double longitude,
				int radiusMeters, java.util.Set<String> includedTypes) {
			return List.of();
		}

		@Override
		public PlaceDetail placeDetails(String placeId) {
			this.calls++;
			return this.detail;
		}

		@Override
		public org.springframework.http.ResponseEntity<byte[]> photoMedia(String photoName,
				int maxWidthPx) {
			return org.springframework.http.ResponseEntity.ok().body(new byte[] {1, 2, 3});
		}

	}

	private static final class FakeRouteProvider implements RouteProvider {

		private final Map<TravelMode, RouteLeg> legs = new EnumMap<>(TravelMode.class);
		private final List<TravelMode> calls = new ArrayList<>();
		private RuntimeException failure;

		@Override
		public RouteLeg computeRoute(double originLat, double originLng, double destLat,
				double destLng, TravelMode mode) {
			this.calls.add(mode);
			if (this.failure != null) {
				throw this.failure;
			}
			return this.legs.get(mode);
		}

	}

}
