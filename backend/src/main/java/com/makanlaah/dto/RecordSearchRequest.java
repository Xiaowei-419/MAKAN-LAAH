package com.makanlaah.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;

public record RecordSearchRequest(
		@NotBlank(message = "must not be blank") @Size(max = 200, message = "must be at most 200 characters") String searchLabel,
		Map<String, Object> selectedFilters) {
}
