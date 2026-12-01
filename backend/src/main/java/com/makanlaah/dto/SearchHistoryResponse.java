package com.makanlaah.dto;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

public record SearchHistoryResponse(UUID id, String searchLabel,
		Map<String, Object> selectedFilters, OffsetDateTime createdAt) {
}
