package com.makanlaah.controller;

import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anySet;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.makanlaah.client.PlaceProvider;
import com.makanlaah.client.PlaceProvider.PlaceCandidate;
import com.makanlaah.client.PlaceProvider.PlaceDetail;
import com.makanlaah.exception.ResourceNotFoundException;
import java.util.List;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/** Verifies the public discovery JSON contract with the provider mocked out. */
@SpringBootTest
@AutoConfigureMockMvc
class DiscoveryControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private PlaceProvider placeProvider;

	@Test
	void nearbyReturnsCuratedJsonForAGuest() throws Exception {
		when(this.placeProvider.searchNearby(anyDouble(), anyDouble(), anyInt(), anySet()))
			.thenReturn(List.of(new PlaceCandidate("ChIJ-1", "Example Nasi Kandar",
				"1 Jalan Example", "malaysian_restaurant",
				List.of("malaysian_restaurant", "restaurant"), 3.1395, 101.687,
				4.6, 321, 1, true, null)));

		this.mockMvc.perform(get("/api/v1/places/nearby")
				.param("lat", "3.139")
				.param("lng", "101.6869")
				.param("radiusMeters", "1500"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.count").value(1))
			.andExpect(jsonPath("$.results[0].placeId").value("ChIJ-1"))
			.andExpect(jsonPath("$.results[0].name").value("Example Nasi Kandar"))
			.andExpect(jsonPath("$.results[0].category").value("malaysian_restaurant"))
			.andExpect(jsonPath("$.results[0].priceLevel").value(1))
			.andExpect(jsonPath("$.results[0].distanceMeters").isNumber())
			.andExpect(jsonPath("$.results[0].score").isNumber())
			.andExpect(jsonPath("$.results[0].reasons").isArray())
			.andExpect(jsonPath("$.results[0].photoUrl").value(Matchers.nullValue()))
			.andExpect(jsonPath("$.results[0].photoAttributions").value(Matchers.empty()));
	}

	@Test
	void nearbyReturnsPhotoProxyUrlAndAttributions() throws Exception {
		when(this.placeProvider.searchNearby(anyDouble(), anyDouble(), anyInt(), anySet()))
			.thenReturn(List.of(new PlaceCandidate("ChIJ-1", "Example Nasi Kandar",
				"1 Jalan Example", "malaysian_restaurant",
				List.of("malaysian_restaurant", "restaurant"), 3.1395, 101.687,
				4.6, 321, 1, true,
				new PlaceProvider.PlacePhoto("places/ChIJ-1/photos/AbCdEf-123",
					List.of(new PlaceProvider.PhotoAttribution("A Photographer",
						"https://maps.google.com/u/0/contrib/123", null))))));

		this.mockMvc.perform(get("/api/v1/places/nearby")
				.param("lat", "3.139")
				.param("lng", "101.6869")
				.param("radiusMeters", "1500"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.results[0].photoUrl")
				.value("/api/v1/places/photo/places/ChIJ-1/photos/AbCdEf-123?maxWidthPx=640"))
			.andExpect(jsonPath("$.results[0].photoAttributions[0].authorName")
				.value("A Photographer"));
	}

	@Test
	void discoveryPostUsesTheSameContract() throws Exception {
		when(this.placeProvider.searchNearby(anyDouble(), anyDouble(), anyInt(), anySet()))
			.thenReturn(List.of());

		this.mockMvc.perform(post("/api/v1/discovery")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{ "origin": { "lat": 3.139, "lng": 101.6869 }, "radiusMeters": 1500 }
					"""))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.count").value(0))
			.andExpect(jsonPath("$.results").isArray());
	}

	@Test
	void placeDetailsReturnCuratedFields() throws Exception {
		when(this.placeProvider.placeDetails("ChIJ-1"))
			.thenReturn(new PlaceDetail("ChIJ-1", "Example Nasi Kandar", "1 Jalan Example",
				"malaysian_restaurant", List.of("malaysian_restaurant", "restaurant"),
				3.1395, 101.687, 4.6, 321, 1, true,
				"03-1234 5678", "https://example.test", "https://maps.google.com/?cid=1",
				List.of("Monday: 10:00 AM - 10:00 PM"), null));

		this.mockMvc.perform(get("/api/v1/places/ChIJ-1"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.placeId").value("ChIJ-1"))
			.andExpect(jsonPath("$.phoneNumber").value("03-1234 5678"))
			.andExpect(jsonPath("$.openingHours[0]").value("Monday: 10:00 AM - 10:00 PM"))
			.andExpect(jsonPath("$.distanceMeters").value(Matchers.nullValue()));
	}

	@Test
	void unknownPlaceReturns404ErrorEnvelope() throws Exception {
		when(this.placeProvider.placeDetails("ChIJ-missing"))
			.thenThrow(new ResourceNotFoundException("Place not found."));

		this.mockMvc.perform(get("/api/v1/places/ChIJ-missing"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.code").value("NOT_FOUND"));
	}

}
