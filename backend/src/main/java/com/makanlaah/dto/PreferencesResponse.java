package com.makanlaah.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record PreferencesResponse(UUID userId, List<String> preferredFoodTypes,
		BigDecimal defaultBudget, Integer maxRadiusM, List<String> preferredModes,
		OffsetDateTime updatedAt) {
}
