package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/**
 * The upstream place provider failed. The response never includes the provider
 * body, status text or credentials; those stay in server logs only.
 */
public class PlaceProviderException extends ApiException {

	private static final long serialVersionUID = 1L;

	public PlaceProviderException() {
		super(HttpStatus.BAD_GATEWAY, "PLACE_PROVIDER_ERROR",
			"The restaurant data provider is unavailable right now. Please try again.");
	}

}
