package com.makanlaah.controller;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.RecordSearchRequest;
import com.makanlaah.dto.SearchHistoryListResponse;
import com.makanlaah.dto.SearchHistoryResponse;
import com.makanlaah.security.AuthenticatedUser;
import com.makanlaah.service.SearchHistoryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/history")
@RequiresDatabase
@Validated
public class SearchHistoryController {

	private final SearchHistoryService historyService;

	public SearchHistoryController(SearchHistoryService historyService) {
		this.historyService = historyService;
	}

	@GetMapping
	public SearchHistoryListResponse recent(@AuthenticationPrincipal Jwt jwt,
			@RequestParam(defaultValue = "20") @Min(1) @Max(50) int limit) {
		return this.historyService.recent(AuthenticatedUser.requireId(jwt), limit);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public SearchHistoryResponse record(@AuthenticationPrincipal Jwt jwt,
			@Valid @RequestBody RecordSearchRequest request) {
		return this.historyService.record(AuthenticatedUser.requireId(jwt), request);
	}

}
