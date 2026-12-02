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
 * Request body for {@code POST /api/v1/discovery}.
 *
 * <p>{@code foodTypes} must be Google Places (New) Table A types such as
 * {@code malaysian_restaurant}; the service rejects unsupported values instead
 * of sending a request Google would fail. {@code transportModes} is accepted
 * for the Phase 8 contract and does not affect Phase 7 results yet.</p>
 */
public record DiscoveryRequest(
		@NotNull @Valid Origin origin,
		@Min(1) @Max(50_000) Integer radiusMeters,
		@Min(1) @Max(4) Integer budget,
		@Size(max = 10) List<@NotBlank @Size(max = 50) String> foodTypes,
		Boolean openNow,
		@Size(max = 3) List<@Pattern(regexp = "WALK|DRIVE|TRANSIT") String> transportModes) {

	public record Origin(
			@NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double lat,
			@NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double lng) {
	}

}
