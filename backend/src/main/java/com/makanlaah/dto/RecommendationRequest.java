package com.makanlaah.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Request body for {@code POST /api/v1/recommendations}.
 *
 * <p>{@code origin} is optional: without it the response still explains the
 * food match, but no travel score is invented. {@code modes} is optional and
 * defaults to all three.</p>
 */
public record RecommendationRequest(
		@NotBlank @Pattern(regexp = "[A-Za-z0-9_.-]{1,300}") String placeId,
		@Valid Origin origin,
		@Valid Preferences preferences,
		@Size(max = 3) List<@Pattern(regexp = "WALK|DRIVE|TRANSIT") String> modes) {

	public record Origin(
			@NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double lat,
			@NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double lng) {
	}

	public record Preferences(
			@Min(1) @Max(4) Integer budget,
			@Size(max = 10) List<@NotBlank @Size(max = 50) String> foodTypes,
			@Min(1) @Max(50_000) Integer radiusMeters) {
	}

}
