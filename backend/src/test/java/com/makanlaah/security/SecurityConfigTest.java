package com.makanlaah.security;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
	// Keep this test offline: a locally configured backend/.env key must not
	// turn the provider-endpoint checks into live Google calls.
	"app.google.places.api-key=",
	"app.google.routes.api-key=",
})
@AutoConfigureMockMvc
class SecurityConfigTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void healthStaysPublic() throws Exception {
		this.mockMvc.perform(get("/api/v1/health"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("ok"));
	}

	@Test
	void protectedEndpointRejectsRequestsWithoutAToken() throws Exception {
		this.mockMvc.perform(get("/api/v1/saved-places"))
			.andExpect(status().isUnauthorized())
			.andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
	}

	@Test
	void invalidBearerTokenIsRejected() throws Exception {
		this.mockMvc.perform(get("/api/v1/saved-places").header("Authorization", "Bearer not-a-real-token"))
			.andExpect(status().isUnauthorized())
			.andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
	}

	@Test
	void nonApiPathsAreDeniedBeforeRouting() throws Exception {
		this.mockMvc.perform(get("/internal/secret"))
			.andExpect(status().isUnauthorized())
			.andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
	}

	@Test
	void guestDiscoveryEndpointsStayPublic() throws Exception {
		// The public surface is exactly: discovery, routes, recommendations,
		// place details and photos. Everything user-specific requires a token.
		for (String path : new String[] {
				"/api/v1/places/nearby?lat=3.139&lng=101.6869",
				"/api/v1/places/ChIJ-example",
				"/api/v1/places/photo/places/ChIJ-example/photos/AbCdEf-123" }) {
			this.mockMvc.perform(get(path))
				// Provider endpoints answer 502/404/etc. from the (mocked)
				// provider, never 401 — routing must treat them as public.
				.andExpect(status().is(serviceUnavailableOrOther()));
		}
	}

	private static org.hamcrest.Matcher<Integer> serviceUnavailableOrOther() {
		return org.hamcrest.Matchers.anyOf(
			org.hamcrest.Matchers.is(502),
			org.hamcrest.Matchers.is(503),
			org.hamcrest.Matchers.is(404));
	}

}
