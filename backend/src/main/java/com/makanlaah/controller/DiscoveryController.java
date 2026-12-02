package com.makanlaah.controller;

import com.makanlaah.dto.DiscoveryRequest;
import com.makanlaah.dto.DiscoveryResponse;
import com.makanlaah.service.DiscoveryService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public guest discovery. Neither endpoint needs a token: browsing restaurants
 * must work before signing in.
 */
@RestController
public class DiscoveryController {

	private final DiscoveryService discoveryService;

	public DiscoveryController(DiscoveryService discoveryService) {
		this.discoveryService = discoveryService;
	}

	/** Documented discovery contract. */
	@PostMapping("/api/v1/discovery")
	public DiscoveryResponse discover(@Valid @RequestBody DiscoveryRequest request) {
		return this.discoveryService.discover(request);
	}

	/**
	 * Query-string alias for the existing frontend results grid. It maps to the
	 * same service rules as {@code POST /api/v1/discovery}.
	 */
	@GetMapping("/api/v1/places/nearby")
	public DiscoveryResponse nearby(
			@RequestParam double lat,
			@RequestParam double lng,
			@RequestParam(required = false) Integer radiusMeters,
			@RequestParam(required = false) Integer budget,
			@RequestParam(required = false) String category,
			@RequestParam(defaultValue = "false") boolean openNow) {

		return this.discoveryService.nearby(lat, lng, radiusMeters, budget, category, openNow);
	}

}
