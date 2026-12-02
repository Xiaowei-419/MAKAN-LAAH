package com.makanlaah.controller;

import com.makanlaah.dto.RouteCompareRequest;
import com.makanlaah.dto.RouteComparisonResponse;
import com.makanlaah.service.RouteService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public route comparison. Guests must be able to see how far a restaurant is
 * before signing in.
 */
@RestController
@RequestMapping("/api/v1/routes")
public class RouteController {

	private final RouteService routeService;

	public RouteController(RouteService routeService) {
		this.routeService = routeService;
	}

	@PostMapping("/compare")
	public RouteComparisonResponse compare(@Valid @RequestBody RouteCompareRequest request) {
		return this.routeService.compare(request);
	}

}
