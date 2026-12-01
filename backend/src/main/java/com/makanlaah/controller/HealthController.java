package com.makanlaah.controller;

import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.makanlaah.dto.HealthResponse;

/**
 * Public liveness endpoint used by the frontend and by deployment health checks.
 */
@RestController
@RequestMapping("/api")
public class HealthController {

	private final String version;

	public HealthController(@Value("${app.version:0.0.1-SNAPSHOT}") String version) {
		this.version = version;
	}

	/**
	 * Canonical path is {@code /api/v1/health}. {@code /api/health} is kept as a
	 * legacy alias so existing deployment health checks keep working.
	 */
	@GetMapping({"/v1/health", "/health"})
	public HealthResponse health() {
		return new HealthResponse("ok", "makan-laah-api", this.version, Instant.now());
	}

}
