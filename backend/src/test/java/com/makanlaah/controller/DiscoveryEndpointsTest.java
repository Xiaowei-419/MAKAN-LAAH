package com.makanlaah.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Guest discovery must be reachable without a token. With the provider key
 * explicitly blank, these tests prove the public route is wired and that the
 * missing configuration is reported honestly instead of a default-deny 403 or a
 * fake result.
 */
@SpringBootTest(properties = "app.google.places.api-key=")
@AutoConfigureMockMvc
class DiscoveryEndpointsTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void postDiscoveryIsPublicAndReportsMissingProvider() throws Exception {
		this.mockMvc.perform(post("/api/v1/discovery")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{ "origin": { "lat": 3.139, "lng": 101.6869 }, "radiusMeters": 1500 }
					"""))
			.andExpect(status().isServiceUnavailable())
			.andExpect(jsonPath("$.code").value("PROVIDER_NOT_CONFIGURED"))
			.andExpect(jsonPath("$.path").value("/api/v1/discovery"));
	}

	@Test
	void nearbyGetAliasIsPublicAndReportsMissingProvider() throws Exception {
		this.mockMvc.perform(get("/api/v1/places/nearby")
				.param("lat", "3.139")
				.param("lng", "101.6869"))
			.andExpect(status().isServiceUnavailable())
			.andExpect(jsonPath("$.code").value("PROVIDER_NOT_CONFIGURED"));
	}

	@Test
	void placeDetailsArePublicAndReportMissingProvider() throws Exception {
		this.mockMvc.perform(get("/api/v1/places/ChIJ-example"))
			.andExpect(status().isServiceUnavailable())
			.andExpect(jsonPath("$.code").value("PROVIDER_NOT_CONFIGURED"));
	}

	@Test
	void invalidDiscoveryBodyIsRejectedBeforeTheProvider() throws Exception {
		this.mockMvc.perform(post("/api/v1/discovery")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{ "origin": { "lat": 120, "lng": 101.6869 } }
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

	@Test
	void missingCoordinatesReturnABadRequest() throws Exception {
		this.mockMvc.perform(get("/api/v1/places/nearby").param("lng", "101.6869"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

	@Test
	void nonNumericRadiusReturnsABadRequest() throws Exception {
		this.mockMvc.perform(get("/api/v1/places/nearby")
				.param("lat", "3.139")
				.param("lng", "101.6869")
				.param("radiusMeters", "wide"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

}
