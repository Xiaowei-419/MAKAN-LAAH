package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/**
 * The Google provider reported a quota or rate-limit problem (HTTP 429).
 *
 * <p>Distinct from {@link PlaceProviderException} so the API can answer 429
 * instead of a generic 502: clients and operators can tell "out of quota"
 * from "provider down", which matters during a demo on a limited budget.</p>
 */
public class ProviderRateLimitedException extends ApiException {

	public ProviderRateLimitedException() {
		super(HttpStatus.TOO_MANY_REQUESTS, "PROVIDER_RATE_LIMITED",
			"The map data provider is rate-limiting requests right now. "
				+ "Please wait a moment and try again.");
	}

}
