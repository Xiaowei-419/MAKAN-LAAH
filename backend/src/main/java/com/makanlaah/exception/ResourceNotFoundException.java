package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/** The requested resource does not exist for the signed-in user. */
public class ResourceNotFoundException extends ApiException {

	private static final long serialVersionUID = 1L;

	public ResourceNotFoundException(String message) {
		super(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
	}

}
