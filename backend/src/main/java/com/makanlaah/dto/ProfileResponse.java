package com.makanlaah.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ProfileResponse(UUID id, String displayName, OffsetDateTime createdAt) {
}
