package com.makanlaah.client;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.makanlaah.client.RouteProvider.RouteLeg;
import com.makanlaah.client.RouteProvider.TravelMode;
import com.makanlaah.config.GoogleRoutesProperties;
import com.makanlaah.exception.RouteProviderException;
import com.makanlaah.exception.RouteProviderNotConfiguredException;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class GoogleRoutesClientTest {

	private static final String BASE_URL = "https://routes.googleapis.com";

	@Test
	void walkRequestUsesFieldMaskKeyAndParsesTheRoute() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GoogleRoutesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/directions/v2:computeRoutes"))
			.andExpect(method(HttpMethod.POST))
			.andExpect(header("X-Goog-Api-Key", "test-key"))
			.andExpect(header("X-Goog-FieldMask", containsString("routes.duration")))
			.andExpect(header("X-Goog-FieldMask", containsString("routes.distanceMeters")))
			.andExpect(content().json("""
				{
				  "origin": { "location": { "latLng": { "latitude": 3.139, "longitude": 101.6869 } } },
				  "destination": { "location": { "latLng": { "latitude": 3.145, "longitude": 101.692 } } },
				  "travelMode": "WALK",
				  "languageCode": "en",
				  "regionCode": "MY"
				}
				""", JsonCompareMode.STRICT))
			.andRespond(withSuccess("""
				{
				  "routes": [
				    { "duration": "354s", "distanceMeters": 416 }
				  ]
				}
				""", MediaType.APPLICATION_JSON));

		RouteLeg leg = client.computeRoute(3.139, 101.6869, 3.145, 101.692, TravelMode.WALK);

		server.verify();
		assertEquals(354, leg.durationSeconds());
		assertEquals(416, leg.distanceMeters());
	}

	@Test
	void transitRequestUsesTheRequestedTravelMode() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GoogleRoutesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/directions/v2:computeRoutes"))
			.andExpect(method(HttpMethod.POST))
			.andExpect(content().json("""
				{
				  "origin": { "location": { "latLng": { "latitude": 3.139, "longitude": 101.6869 } } },
				  "destination": { "location": { "latLng": { "latitude": 3.145, "longitude": 101.692 } } },
				  "travelMode": "TRANSIT",
				  "languageCode": "en",
				  "regionCode": "MY"
				}
				""", JsonCompareMode.STRICT))
			.andRespond(withSuccess("""
				{ "routes": [ { "duration": "2963s", "distanceMeters": 8712 } ] }
				""", MediaType.APPLICATION_JSON));

		RouteLeg leg = client.computeRoute(3.139, 101.6869, 3.145, 101.692, TravelMode.TRANSIT);

		server.verify();
		assertEquals(2963, leg.durationSeconds());
		assertEquals(8712, leg.distanceMeters());
	}

	@Test
	void emptyRoutesMeansNoRouteRatherThanAFabricatedOne() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GoogleRoutesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/directions/v2:computeRoutes"))
			.andRespond(withSuccess("{ \"routes\": [] }", MediaType.APPLICATION_JSON));

		assertNull(client.computeRoute(3.139, 101.6869, 3.145, 101.692, TravelMode.WALK));
		server.verify();
	}

	@Test
	void malformedDurationIsNotGuessed() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GoogleRoutesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/directions/v2:computeRoutes"))
			.andRespond(withSuccess("""
				{ "routes": [ { "duration": "unknown", "distanceMeters": 416 } ] }
				""", MediaType.APPLICATION_JSON));

		RouteLeg leg = client.computeRoute(3.139, 101.6869, 3.145, 101.692, TravelMode.WALK);

		server.verify();
		assertNull(leg.durationSeconds());
		assertEquals(416, leg.distanceMeters());
	}

	@Test
	void blankApiKeyNeverCallsTheProvider() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GoogleRoutesClient client = client(builder, "");

		RouteProviderNotConfiguredException exception = assertThrows(
			RouteProviderNotConfiguredException.class,
			() -> client.computeRoute(3.139, 101.6869, 3.145, 101.692, TravelMode.WALK));

		assertEquals(HttpStatus.SERVICE_UNAVAILABLE, exception.status());
		assertEquals("PROVIDER_NOT_CONFIGURED", exception.code());
		server.verify();
	}

	@Test
	void providerFailureBecomesBadGateway() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GoogleRoutesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/directions/v2:computeRoutes"))
			.andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));

		RouteProviderException exception = assertThrows(RouteProviderException.class,
			() -> client.computeRoute(3.139, 101.6869, 3.145, 101.692, TravelMode.WALK));

		assertEquals(HttpStatus.BAD_GATEWAY, exception.status());
		assertEquals("ROUTE_PROVIDER_ERROR", exception.code());
	}

	@Test
	void rateLimitedProviderBecomes429WithDistinctCode() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GoogleRoutesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/directions/v2:computeRoutes"))
			.andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

		com.makanlaah.exception.ProviderRateLimitedException exception = assertThrows(
			com.makanlaah.exception.ProviderRateLimitedException.class,
			() -> client.computeRoute(3.139, 101.6869, 3.145, 101.692, TravelMode.WALK));

		assertEquals(HttpStatus.TOO_MANY_REQUESTS, exception.status());
		assertEquals("PROVIDER_RATE_LIMITED", exception.code());
	}

	private static GoogleRoutesClient client(RestClient.Builder builder, String apiKey) {
		GoogleRoutesProperties properties = new GoogleRoutesProperties(apiKey, BASE_URL,
			Duration.ofSeconds(1), Duration.ofSeconds(1), "en", "MY");
		RestClient restClient = builder.baseUrl(BASE_URL).build();
		return new GoogleRoutesClient(restClient, properties);
	}

}
