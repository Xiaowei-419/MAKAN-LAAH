package com.makanlaah.exception;

import org.springframework.http.HttpStatus;

/** The user already saved this place; the unique constraint rejected it. */
public class DuplicateSavedPlaceException extends ApiException {

	private static final long serialVersionUID = 1L;

	public DuplicateSavedPlaceException(String placeId) {
		super(HttpStatus.CONFLICT, "DUPLICATE_SAVED_PLACE",
			"Place " + placeId + " is already saved.");
	}

}
