package com.makanlaah.controller;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.PreferencesResponse;
import com.makanlaah.dto.UpdatePreferencesRequest;
import com.makanlaah.security.AuthenticatedUser;
import com.makanlaah.service.PreferenceService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/preferences")
@RequiresDatabase
public class PreferenceController {

	private final PreferenceService preferenceService;

	public PreferenceController(PreferenceService preferenceService) {
		this.preferenceService = preferenceService;
	}

	@GetMapping
	public PreferencesResponse get(@AuthenticationPrincipal Jwt jwt) {
		return this.preferenceService.get(AuthenticatedUser.requireId(jwt));
	}

	@PutMapping
	public PreferencesResponse update(@AuthenticationPrincipal Jwt jwt,
			@Valid @RequestBody UpdatePreferencesRequest request) {
		return this.preferenceService.update(AuthenticatedUser.requireId(jwt), request);
	}

}
