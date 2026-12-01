package com.makanlaah.dto;

import java.time.Instant;

/**
 * Response body for {@code GET /api/health}.
 */
public record HealthResponse(String status, String service, String version, Instant timestamp) {
}
