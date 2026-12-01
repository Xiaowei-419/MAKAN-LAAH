package com.makanlaah.controller;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.ProfileResponse;
import com.makanlaah.dto.UpdateProfileRequest;
import com.makanlaah.security.AuthenticatedUser;
import com.makanlaah.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/profile")
@RequiresDatabase
public class ProfileController {

	private final ProfileService profileService;

	public ProfileController(ProfileService profileService) {
		this.profileService = profileService;
	}

	@GetMapping
	public ProfileResponse get(@AuthenticationPrincipal Jwt jwt) {
		return this.profileService.getOrCreate(AuthenticatedUser.requireId(jwt));
	}

	@PutMapping
	public ProfileResponse update(@AuthenticationPrincipal Jwt jwt,
			@Valid @RequestBody UpdateProfileRequest request) {
		return this.profileService.update(AuthenticatedUser.requireId(jwt), request);
	}

}
