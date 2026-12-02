package com.makanlaah.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration for the server-side Google Routes API integration.
 *
 * <p>The API key is shared with Places through {@code GOOGLE_MAPS_API_KEY} and
 * never leaves the backend. When it is blank the route endpoint answers
 * {@code 503 PROVIDER_NOT_CONFIGURED} instead of calling Google.</p>
 */
@ConfigurationProperties(prefix = "app.google.routes")
public record GoogleRoutesProperties(
		String apiKey,
		String baseUrl,
		Duration connectTimeout,
		Duration readTimeout,
		String languageCode,
		String regionCode) {

	public GoogleRoutesProperties {
		apiKey = apiKey == null ? "" : apiKey.trim();
		baseUrl = isBlank(baseUrl) ? "https://routes.googleapis.com" : stripTrailingSlash(baseUrl.trim());
		connectTimeout = connectTimeout == null ? Duration.ofSeconds(3) : connectTimeout;
		// Route computation is slower than a nearby search; keep a separate budget.
		readTimeout = readTimeout == null ? Duration.ofSeconds(8) : readTimeout;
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
