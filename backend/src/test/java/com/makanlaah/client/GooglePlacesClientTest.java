package com.makanlaah.client;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.makanlaah.client.PlaceProvider.PlaceCandidate;
import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.config.GooglePlacesProperties;
import com.makanlaah.exception.PlaceProviderException;
import com.makanlaah.exception.ProviderNotConfiguredException;
import com.makanlaah.exception.ResourceNotFoundException;
import java.time.Duration;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class GooglePlacesClientTest {

	private static final String BASE_URL = "https://places.googleapis.com";

	@Test
	void nearbyRequestUsesFieldMaskKeyAndReturnsCuratedPlaces() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/v1/places:searchNearby"))
			.andExpect(method(HttpMethod.POST))
			.andExpect(header("X-Goog-Api-Key", "test-key"))
			.andExpect(header("X-Goog-FieldMask", containsString("places.priceLevel")))
			.andExpect(header("X-Goog-FieldMask", containsString("places.types")))
			.andExpect(header("X-Goog-FieldMask", containsString("places.currentOpeningHours.openNow")))
			.andExpect(content().json("""
				{
				  "includedTypes": ["malaysian_restaurant"],
				  "maxResultCount": 20,
				  "rankPreference": "DISTANCE",
				  "locationRestriction": {
				    "circle": {
				      "center": { "latitude": 3.139, "longitude": 101.6869 },
				      "radius": 1500
				    }
				  },
				  "languageCode": "en",
				  "regionCode": "MY"
				}
				""", JsonCompareMode.STRICT))
			.andRespond(withSuccess("""
				{
				  "places": [
				    {
				      "id": "ChIJ-place-1",
				      "displayName": { "text": "Nasi Kandar Example", "languageCode": "en" },
				      "formattedAddress": "Jalan Example, Kuala Lumpur",
				      "location": { "latitude": 3.14, "longitude": 101.69 },
				      "primaryType": "malaysian_restaurant",
				      "types": ["malaysian_restaurant", "restaurant"],
				      "rating": 4.5,
				      "userRatingCount": 120,
				      "priceLevel": "PRICE_LEVEL_INEXPENSIVE",
				      "currentOpeningHours": { "openNow": true }
				    },
				    {
				      "id": "ChIJ-place-2",
				      "displayName": { "text": "Place Without Rating" },
				      "location": { "latitude": 3.141, "longitude": 101.691 }
				    }
				  ]
				}
				""", MediaType.APPLICATION_JSON));

		List<PlaceCandidate> places = client.searchNearby(3.139, 101.6869, 1500,
			Set.of("malaysian_restaurant"));

		server.verify();
		assertEquals(2, places.size());

		PlaceCandidate first = places.get(0);
		assertEquals("ChIJ-place-1", first.placeId());
		assertEquals("Nasi Kandar Example", first.name());
		assertEquals("Jalan Example, Kuala Lumpur", first.address());
		assertEquals("malaysian_restaurant", first.category());
		assertEquals(List.of("malaysian_restaurant", "restaurant"), first.types());
		assertEquals(3.14, first.latitude());
		assertEquals(4.5, first.rating());
		assertEquals(120, first.reviewCount());
		assertEquals(1, first.priceLevel());
		assertEquals(Boolean.TRUE, first.openNow());

		PlaceCandidate second = places.get(1);
		assertNull(second.rating());
		assertNull(second.priceLevel());
		assertNull(second.openNow());
		assertNull(second.category());
		assertNull(second.types());
	}

	@Test
	void placeDetailsMapsOnlyCuratedFields() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/v1/places/ChIJ-place-1"))
			.andExpect(method(HttpMethod.GET))
			.andExpect(header("X-Goog-Api-Key", "test-key"))
			.andExpect(header("X-Goog-FieldMask", containsString("regularOpeningHours.weekdayDescriptions")))
			.andExpect(header("X-Goog-FieldMask", containsString("types")))
			.andRespond(withSuccess("""
				{
				  "id": "ChIJ-place-1",
				  "displayName": { "text": "Nasi Kandar Example", "languageCode": "en" },
				  "formattedAddress": "Jalan Example, Kuala Lumpur",
				  "location": { "latitude": 3.14, "longitude": 101.69 },
				  "primaryType": "malaysian_restaurant",
				  "types": ["malaysian_restaurant", "restaurant"],
				  "rating": 4.5,
				  "userRatingCount": 120,
				  "priceLevel": "PRICE_LEVEL_MODERATE",
				  "currentOpeningHours": { "openNow": false },
				  "regularOpeningHours": {
				    "openNow": true,
				    "weekdayDescriptions": [
				      "Monday: 10:00 AM \\u2013 10:00 PM",
				      "Tuesday: 10:00 AM \\u2013 10:00 PM"
				    ]
				  },
				  "nationalPhoneNumber": "03-1234 5678",
				  "websiteUri": "https://example.test",
				  "googleMapsUri": "https://maps.google.com/?cid=123"
				}
				""", MediaType.APPLICATION_JSON));

		PlaceDetail detail = client.placeDetails("ChIJ-place-1");

		server.verify();
		assertEquals("ChIJ-place-1", detail.placeId());
		assertEquals("Nasi Kandar Example", detail.name());
		assertEquals(List.of("malaysian_restaurant", "restaurant"), detail.types());
		assertEquals(2, detail.priceLevel());
		assertEquals(Boolean.FALSE, detail.openNow());
		assertEquals("03-1234 5678", detail.phoneNumber());
		assertEquals("https://example.test", detail.website());
		assertEquals("https://maps.google.com/?cid=123", detail.mapsUrl());
		assertEquals(2, detail.openingHours().size());
		assertTrue(detail.openingHours().get(0).startsWith("Monday:"));
	}

	@Test
	void blankApiKeyNeverCallsTheProvider() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "");

		ProviderNotConfiguredException exception = assertThrows(ProviderNotConfiguredException.class,
			() -> client.searchNearby(3.139, 101.6869, 1500, Set.of("restaurant")));

		assertEquals(HttpStatus.SERVICE_UNAVAILABLE, exception.status());
		assertEquals("PROVIDER_NOT_CONFIGURED", exception.code());
		server.verify();
	}

	@Test
	void providerFailureBecomesBadGateway() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/v1/places:searchNearby"))
			.andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));

		PlaceProviderException exception = assertThrows(PlaceProviderException.class,
			() -> client.searchNearby(3.139, 101.6869, 1500, Set.of("restaurant")));

		assertEquals(HttpStatus.BAD_GATEWAY, exception.status());
		assertEquals("PLACE_PROVIDER_ERROR", exception.code());
	}

	@Test
	void rateLimitedProviderBecomes429WithDistinctCode() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/v1/places:searchNearby"))
			.andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

		com.makanlaah.exception.ProviderRateLimitedException exception = assertThrows(
			com.makanlaah.exception.ProviderRateLimitedException.class,
			() -> client.searchNearby(3.139, 101.6869, 1500, Set.of("restaurant")));

		assertEquals(HttpStatus.TOO_MANY_REQUESTS, exception.status());
		assertEquals("PROVIDER_RATE_LIMITED", exception.code());
	}

	@Test
	void unknownPlaceDetailsBecomesNotFound() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/v1/places/ChIJ-missing"))
			.andRespond(withStatus(HttpStatus.NOT_FOUND));

		ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class,
			() -> client.placeDetails("ChIJ-missing"));

		assertEquals(HttpStatus.NOT_FOUND, exception.status());
		assertEquals("NOT_FOUND", exception.code());
	}

	@Test
	void unsafePlaceIdIsRejectedBeforeHttp() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		assertThrows(com.makanlaah.exception.ApiException.class,
			() -> client.placeDetails("../admin"));

		server.verify();
	}

	@Test
	void nearbyAndDetailsCarryTheFirstPhotoWithAttributions() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/v1/places/ChIJ-place-1"))
			.andExpect(header("X-Goog-FieldMask", containsString("photos")))
			.andRespond(withSuccess("""
				{
				  "id": "ChIJ-place-1",
				  "displayName": { "text": "Nasi Kandar Example" },
				  "photos": [
				    {
				      "name": "places/ChIJ-place-1/photos/AbCdEf-123",
				      "widthPx": 1600,
				      "heightPx": 1067,
				      "authorAttributions": [
				        { "authorName": "A Photographer", "authorUrl": "https://maps.google.com/u/0/contrib/123" }
				      ]
				    }
				  ]
				}
				""", MediaType.APPLICATION_JSON));

		PlaceDetail detail = client.placeDetails("ChIJ-place-1");

		server.verify();
		assertEquals("places/ChIJ-place-1/photos/AbCdEf-123", detail.photo().photoName());
		assertEquals(1, detail.photo().authorAttributions().size());
		assertEquals("A Photographer", detail.photo().authorAttributions().get(0).authorName());
	}

	@Test
	void photoMediaStreamsBytesWithKeyAndClampedWidth() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		server.expect(requestTo(BASE_URL + "/v1/places/ChIJ-place-1/photos/AbCdEf-123/media?maxWidthPx=640"))
			.andExpect(method(HttpMethod.GET))
			.andExpect(header("X-Goog-Api-Key", "test-key"))
			.andRespond(withSuccess(new byte[] {1, 2, 3}, MediaType.IMAGE_JPEG));

		var response = client.photoMedia("places/ChIJ-place-1/photos/AbCdEf-123", 640);

		server.verify();
		assertEquals(3, response.getBody().length);
	}

	@Test
	void unsafePhotoNameIsRejectedBeforeHttp() {
		RestClient.Builder builder = RestClient.builder();
		MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
		GooglePlacesClient client = client(builder, "test-key");

		assertThrows(com.makanlaah.exception.ApiException.class,
			() -> client.photoMedia("https://evil.example/secret", 640));

		server.verify();
	}

	private static GooglePlacesClient client(RestClient.Builder builder, String apiKey) {
		GooglePlacesProperties properties = new GooglePlacesProperties(apiKey, BASE_URL,
			Duration.ofSeconds(1), Duration.ofSeconds(1), 20, "en", "MY");
		RestClient restClient = builder.baseUrl(BASE_URL).build();
		return new GooglePlacesClient(restClient, properties);
	}

}
