package com.makanlaah.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.makanlaah.client.RouteProvider;
import com.makanlaah.client.RouteProvider.RouteLeg;
import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.dto.RouteCompareRequest;
import com.makanlaah.dto.RouteComparisonResponse;
import com.makanlaah.exception.ApiException;
import com.makanlaah.exception.RouteProviderException;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class RouteServiceTest {

	@Test
	void missingModeIsUnavailableInsteadOfGuessed() {
		FakeProvider provider = new FakeProvider();
		provider.legs.put(TravelMode.WALK, new RouteLeg(480, 640));
		provider.legs.put(TravelMode.DRIVE, new RouteLeg(300, 2100));
		RouteService service = new RouteService(provider);

		RouteComparisonResponse response = service.compare(request(null));

		assertEquals(List.of("WALK", "DRIVE", "TRANSIT"),
			response.modes().stream().map(RouteComparisonResponse.RouteOption::mode).toList());

		RouteComparisonResponse.RouteOption walk = response.modes().get(0);
		assertTrue(walk.available());
		assertEquals(480, walk.durationSeconds());
		assertEquals(640, walk.distanceMeters());

		RouteComparisonResponse.RouteOption transit = response.modes().get(2);
		assertFalse(transit.available());
		assertNull(transit.durationSeconds());
		assertNull(transit.distanceMeters());
		assertEquals("No transit route found.", transit.message());
	}

	@Test
	void onlyRequestedModesAreComputed() {
		FakeProvider provider = new FakeProvider();
		provider.legs.put(TravelMode.WALK, new RouteLeg(480, 640));
		provider.legs.put(TravelMode.TRANSIT, new RouteLeg(900, 3000));
		RouteService service = new RouteService(provider);

		RouteComparisonResponse response = service.compare(request(List.of("WALK", "TRANSIT")));

		assertEquals(List.of("WALK", "TRANSIT"),
			response.modes().stream().map(RouteComparisonResponse.RouteOption::mode).toList());
		assertEquals(2, provider.calls.size());
	}

	@Test
	void duplicateModesAreComputedOnce() {
		FakeProvider provider = new FakeProvider();
		RouteService service = new RouteService(provider);

		RouteComparisonResponse response = service.compare(request(List.of("WALK", "WALK")));

		assertEquals(1, response.modes().size());
		assertEquals(1, provider.calls.size());
	}

	@Test
	void providerFailureIsNotConvertedIntoAFakeRoute() {
		FakeProvider provider = new FakeProvider();
		provider.failure = new RouteProviderException();
		RouteService service = new RouteService(provider);

		assertThrows(RouteProviderException.class, () -> service.compare(request(null)));
	}

	@Test
	void unsupportedModeIsRejected() {
		FakeProvider provider = new FakeProvider();
		RouteService service = new RouteService(provider);

		ApiException exception = assertThrows(ApiException.class,
			() -> service.compare(request(List.of("FLY"))));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
		assertEquals("INVALID_REQUEST", exception.code());
	}

	@Test
	void invalidCoordinatesAreRejectedBeforeTheProvider() {
		FakeProvider provider = new FakeProvider();
		RouteService service = new RouteService(provider);

		RouteCompareRequest badRequest = new RouteCompareRequest(
			new RouteCompareRequest.Endpoint(120.0, 101.6869),
			new RouteCompareRequest.Endpoint(3.145, 101.692),
			null);

		ApiException exception = assertThrows(ApiException.class,
			() -> service.compare(badRequest));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
		assertTrue(provider.calls.isEmpty());
	}

	@Test
	void sameOriginAndDestinationIsRejectedBeforeTheProvider() {
		FakeProvider provider = new FakeProvider();
		RouteService service = new RouteService(provider);

		RouteCompareRequest samePoint = new RouteCompareRequest(
			new RouteCompareRequest.Endpoint(3.139, 101.6869),
			new RouteCompareRequest.Endpoint(3.139, 101.6869),
			null);

		ApiException exception = assertThrows(ApiException.class,
			() -> service.compare(samePoint));

		assertEquals(HttpStatus.BAD_REQUEST, exception.status());
		assertTrue(provider.calls.isEmpty());
	}

	@Test
	void nonsenseProviderValuesAreDroppedInsteadOfDisplayed() {
		FakeProvider provider = new FakeProvider();
		provider.legs.put(TravelMode.WALK, new RouteLeg(-5, 640));
		provider.legs.put(TravelMode.DRIVE, new RouteLeg(300, null));
		RouteService service = new RouteService(provider);

		RouteComparisonResponse response = service.compare(request(null));

		// Negative duration is dropped; the real distance keeps the mode honest
		// but the row never shows a made-up time.
		RouteComparisonResponse.RouteOption walk = response.modes().get(0);
		assertTrue(walk.available());
		assertNull(walk.durationSeconds());
		assertEquals(640, walk.distanceMeters());

		// A leg with only a duration is still a usable route.
		RouteComparisonResponse.RouteOption drive = response.modes().get(1);
		assertTrue(drive.available());
		assertEquals(300, drive.durationSeconds());
		assertNull(drive.distanceMeters());
	}

	@Test
	void aLegWithOnlyNonsenseValuesIsUnavailable() {
		FakeProvider provider = new FakeProvider();
		provider.legs.put(TravelMode.TRANSIT, new RouteLeg(-5, -10));
		RouteService service = new RouteService(provider);

		RouteComparisonResponse response = service.compare(request(null));

		RouteComparisonResponse.RouteOption transit = response.modes().get(2);
		assertFalse(transit.available());
		assertNull(transit.durationSeconds());
		assertNull(transit.distanceMeters());
		assertEquals("No transit route found.", transit.message());
	}

	private static RouteCompareRequest request(List<String> modes) {
		return new RouteCompareRequest(
			new RouteCompareRequest.Endpoint(3.139, 101.6869),
			new RouteCompareRequest.Endpoint(3.145, 101.692),
			modes);
	}

	private static final class FakeProvider implements RouteProvider {

		final Map<TravelMode, RouteLeg> legs = new EnumMap<>(TravelMode.class);
		final List<TravelMode> calls = new java.util.ArrayList<>();
		RuntimeException failure;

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
