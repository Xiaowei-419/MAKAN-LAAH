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
 * Recommendation is public. With the provider key blank these tests prove the
 * endpoint is wired and that missing configuration is reported honestly instead
 * of a default-deny 403 or a fabricated score.
 */
@SpringBootTest(properties = {
		"app.google.places.api-key=",
		"app.google.routes.api-key="
})
@AutoConfigureMockMvc
class RecommendationEndpointsTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void postRecommendationIsPublicAndReportsMissingProvider() throws Exception {
		this.mockMvc.perform(post("/api/v1/recommendations")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "placeId": "ChIJ9WtuK503zDERKWARzzUhq0Y",
					  "origin": { "lat": 3.118, "lng": 101.677 },
					  "preferences": { "budget": 2, "foodTypes": ["restaurant"], "radiusMeters": 1500 },
					  "modes": ["WALK", "DRIVE", "TRANSIT"]
					}
					"""))
			.andExpect(status().isServiceUnavailable())
			.andExpect(jsonPath("$.code").value("PROVIDER_NOT_CONFIGURED"))
			.andExpect(jsonPath("$.path").value("/api/v1/recommendations"));
	}

	@Test
	void invalidPlaceIdIsRejected() throws Exception {
		this.mockMvc.perform(post("/api/v1/recommendations")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{ "placeId": "../admin", "preferences": { "budget": 2 } }
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

	@Test
	void unsupportedModeIsRejected() throws Exception {
		this.mockMvc.perform(post("/api/v1/recommendations")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "placeId": "ChIJ9WtuK503zDERKWARzzUhq0Y",
					  "origin": { "lat": 3.118, "lng": 101.677 },
					  "modes": ["FLY"]
					}
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

	@Test
	void invalidBudgetIsRejected() throws Exception {
		this.mockMvc.perform(post("/api/v1/recommendations")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "placeId": "ChIJ9WtuK503zDERKWARzzUhq0Y",
					  "preferences": { "budget": 9 }
					}
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
	}

}
