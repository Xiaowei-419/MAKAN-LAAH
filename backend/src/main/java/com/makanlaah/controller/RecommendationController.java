package com.makanlaah.controller;

import com.makanlaah.dto.PlaceRecommendationResponse;
import com.makanlaah.dto.RecommendationRequest;
import com.makanlaah.service.PlaceRecommendationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public, explainable recommendation for one place.
 *
 * <p>Guests can see the score and reasons without an account, like discovery
 * and route comparison.</p>
 */
@RestController
@RequestMapping("/api/v1/recommendations")
public class RecommendationController {

	private final PlaceRecommendationService recommendationService;

	public RecommendationController(PlaceRecommendationService recommendationService) {
		this.recommendationService = recommendationService;
	}

	@PostMapping
	public PlaceRecommendationResponse recommend(@Valid @RequestBody RecommendationRequest request) {
		return this.recommendationService.recommend(request);
	}

}
