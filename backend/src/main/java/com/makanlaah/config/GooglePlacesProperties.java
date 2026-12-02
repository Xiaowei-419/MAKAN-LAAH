package com.makanlaah.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration for the server-side Google Places API (New) integration.
 *
 * <p>The API key is read from the environment (or the git-ignored
 * {@code backend/.env}) and never leaves the backend. When it is blank the
 * discovery endpoints answer {@code 503 PROVIDER_NOT_CONFIGURED} instead of
 * calling Google.</p>
 */
@ConfigurationProperties(prefix = "app.google.places")
public record GooglePlacesProperties(
		String apiKey,
		String baseUrl,
		Duration connectTimeout,
		Duration readTimeout,
		Integer maxResults,
		String languageCode,
		String regionCode) {

	public GooglePlacesProperties {
		apiKey = apiKey == null ? "" : apiKey.trim();
		baseUrl = isBlank(baseUrl) ? "https://places.googleapis.com" : stripTrailingSlash(baseUrl.trim());
		connectTimeout = connectTimeout == null ? Duration.ofSeconds(3) : connectTimeout;
		readTimeout = readTimeout == null ? Duration.ofSeconds(6) : readTimeout;
		maxResults = maxResults == null ? 20 : Math.max(1, Math.min(20, maxResults));
		languageCode = isBlank(languageCode) ? "en" : languageCode.trim();
		regionCode = isBlank(regionCode) ? "MY" : regionCode.trim();
	}

	public boolean configured() {
		return !this.apiKey.isBlank();
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}

	private static String stripTrailingSlash(String value) {
		return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
	}

}
