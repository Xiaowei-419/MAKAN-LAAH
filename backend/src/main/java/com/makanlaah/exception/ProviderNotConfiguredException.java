package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/**
 * The server has no Google Places API key configured. Guest discovery is wired
 * up, but live place data cannot be fetched yet. The message deliberately says
 * nothing about the missing value.
 */
public class ProviderNotConfiguredException extends ApiException {

	private static final long serialVersionUID = 1L;

	public ProviderNotConfiguredException() {
		super(HttpStatus.SERVICE_UNAVAILABLE, "PROVIDER_NOT_CONFIGURED",
			"Live restaurant data is not configured on this server yet.");
	}

}
