package com.makanlaah.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Request body for {@code POST /api/v1/routes/compare}.
 *
 * <p>An omitted or empty {@code modes} list means all three modes. Unknown modes
 * are rejected instead of being silently ignored.</p>
 */
public record RouteCompareRequest(
		@NotNull @Valid Endpoint origin,
		@NotNull @Valid Endpoint destination,
		@Size(max = 3) List<@Pattern(regexp = "WALK|DRIVE|TRANSIT") String> modes) {

	public record Endpoint(
			@NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double lat,
			@NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double lng) {
	}

}
