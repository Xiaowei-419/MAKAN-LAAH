package com.makanlaah.api.health;

import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

	@GetMapping("/health")
	public HealthResponse health() {
		return new HealthResponse("ok", "makan-laah-api", this.version, Instant.now());
	}

	public record HealthResponse(String status, String service, String version, Instant timestamp) {
	}

}
