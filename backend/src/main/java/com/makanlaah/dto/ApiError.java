package com.makanlaah.dto;

import java.time.Instant;

/**
 * JSON error body returned by both the MVC exception handler and the security
 * filters, so clients always get machine-readable errors instead of HTML.
 */
public record ApiError(Instant timestamp, int status, String code, String message, String path) {
}
