package com.makanlaah.controller;

import com.makanlaah.dto.PlaceDetailsResponse;
import com.makanlaah.service.DiscoveryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public, curated place details. Raw Google payloads are never returned. */
@RestController
@RequestMapping("/api/v1/places")
public class PlaceController {

	private final DiscoveryService discoveryService;

	public PlaceController(DiscoveryService discoveryService) {
		this.discoveryService = discoveryService;
	}

	@GetMapping("/{placeId}")
	public PlaceDetailsResponse details(@PathVariable String placeId) {
		return this.discoveryService.details(placeId);
	}

}
