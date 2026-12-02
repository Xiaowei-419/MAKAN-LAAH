package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/**
 * The server has no Google Routes API key configured. The message deliberately
 * says nothing about the missing value.
 */
public class RouteProviderNotConfiguredException extends ApiException {

	private static final long serialVersionUID = 1L;

	public RouteProviderNotConfiguredException() {
		super(HttpStatus.SERVICE_UNAVAILABLE, "PROVIDER_NOT_CONFIGURED",
			"Live route data is not configured on this server yet.");
	}

}
