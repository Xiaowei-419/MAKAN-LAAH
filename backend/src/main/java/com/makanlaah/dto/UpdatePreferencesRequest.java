package com.makanlaah.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

/**
 * A null list means "no preference". Values are validated so the database
 * constraints never surface as a 500.
 */
public record UpdatePreferencesRequest(
		@Size(max = 20, message = "must contain at most 20 items") List<@Size(max = 40, message = "items must be at most 40 characters") String> preferredFoodTypes,
		@DecimalMin(value = "0.00", message = "must be zero or greater") @Digits(integer = 8, fraction = 2, message = "must have at most 8 integer and 2 decimal digits") BigDecimal defaultBudget,
		@Positive(message = "must be greater than zero") @Max(value = 50000, message = "must be at most 50000") Integer maxRadiusM,
		@Size(max = 10, message = "must contain at most 10 items") List<@Size(max = 20, message = "items must be at most 20 characters") String> preferredModes) {
}
