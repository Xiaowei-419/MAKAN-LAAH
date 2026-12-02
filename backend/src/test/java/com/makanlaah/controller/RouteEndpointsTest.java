package com.makanlaah.controller;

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
 * Route comparison is public. With the provider key blank these tests prove the
 * endpoint is wired and that missing configuration is reported honestly instead
 * of a default-deny 403 or a fabricated route.
 */
@SpringBootTest(properties = {
		"app.google.places.api-key=",
		"app.google.routes.api-key="
})
@AutoConfigureMockMvc
class RouteEndpointsTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void postCompareIsPublicAndReportsMissingProvider() throws Exception {
		this.mockMvc.perform(post("/api/v1/routes/compare")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "origin": { "lat": 3.139, "lng": 101.6869 },
					  "destination": { "lat": 3.145, "lng": 101.692 },
					  "modes": ["WALK", "DRIVE", "TRANSIT"]
					}
					"""))
			.andExpect(status().isServiceUnavailable())
			.andExpect(jsonPath("$.code").value("PROVIDER_NOT_CONFIGURED"))
			.andExpect(jsonPath("$.path").value("/api/v1/routes/compare"));
	}

	@Test
	void invalidCoordinatesAreRejectedBeforeTheProvider() throws Exception {
		this.mockMvc.perform(post("/api/v1/routes/compare")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{ "origin": { "lat": 120, "lng": 101.6869 }, "destination": { "lat": 3.145, "lng": 101.692 } }
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

	@Test
	void unsupportedModeIsRejected() throws Exception {
		this.mockMvc.perform(post("/api/v1/routes/compare")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "origin": { "lat": 3.139, "lng": 101.6869 },
					  "destination": { "lat": 3.145, "lng": 101.692 },
					  "modes": ["FLY"]
					}
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

}
