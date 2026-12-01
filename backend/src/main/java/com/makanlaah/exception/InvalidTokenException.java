package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/** The bearer token is missing a usable subject, or cannot be verified. */
public class InvalidTokenException extends ApiException {

	private static final long serialVersionUID = 1L;

	public InvalidTokenException(String message) {
		super(HttpStatus.UNAUTHORIZED, "INVALID_TOKEN", message);
	}

}
