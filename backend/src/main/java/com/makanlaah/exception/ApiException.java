package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/**
 * Base class for expected API failures that map to a specific status code and a
 * stable machine-readable {@code code}.
 */
public class ApiException extends RuntimeException {

	private static final long serialVersionUID = 1L;

	private final HttpStatus status;
	private final String code;

	public ApiException(HttpStatus status, String code, String message) {
		super(message);
		this.status = status;
		this.code = code;
	}

	public HttpStatus status() {
		return this.status;
	}

	public String code() {
		return this.code;
	}

}
