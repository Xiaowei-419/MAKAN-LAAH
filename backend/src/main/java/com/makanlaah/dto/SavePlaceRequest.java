package com.makanlaah.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Ownership is never accepted from the client: the user id comes from the JWT.
 */
public record SavePlaceRequest(
		@NotBlank(message = "must not be blank") @Size(max = 2048, message = "must be at most 2048 characters") String placeId,
		@Size(max = 500, message = "must be at most 500 characters") String note) {
}
