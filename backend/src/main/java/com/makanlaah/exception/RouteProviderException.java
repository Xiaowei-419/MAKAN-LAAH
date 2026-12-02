package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/**
 * The upstream route provider failed. The response never includes the provider
 * body, status text or credentials; those stay in server logs only.
 */
public class RouteProviderException extends ApiException {

	private static final long serialVersionUID = 1L;

	public RouteProviderException() {
		super(HttpStatus.BAD_GATEWAY, "ROUTE_PROVIDER_ERROR",
			"The route provider is unavailable right now. Please try again.");
	}

}
