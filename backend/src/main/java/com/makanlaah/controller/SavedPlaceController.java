package com.makanlaah.controller;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.SavePlaceRequest;
import com.makanlaah.dto.SavedPlaceListResponse;
import com.makanlaah.dto.SavedPlaceResponse;
import com.makanlaah.security.AuthenticatedUser;
import com.makanlaah.service.SavedPlaceService;
import jakarta.validation.Valid;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriUtils;

/**
 * Saved places for the signed-in user. Ownership is always the JWT subject; the
 * client cannot choose another user id.
 */
@RestController
@RequestMapping("/api/v1/saved-places")
@RequiresDatabase
public class SavedPlaceController {

	private final SavedPlaceService savedPlaceService;

	public SavedPlaceController(SavedPlaceService savedPlaceService) {
		this.savedPlaceService = savedPlaceService;
	}

	@GetMapping
	public SavedPlaceListResponse list(@AuthenticationPrincipal Jwt jwt) {
		return this.savedPlaceService.list(AuthenticatedUser.requireId(jwt));
	}

	@PostMapping
	public ResponseEntity<SavedPlaceResponse> save(@AuthenticationPrincipal Jwt jwt,
			@Valid @RequestBody SavePlaceRequest request) {

		SavedPlaceResponse saved = this.savedPlaceService.save(AuthenticatedUser.requireId(jwt), request);

		URI location = URI.create("/api/v1/saved-places/"
				+ UriUtils.encodePathSegment(saved.placeId(), StandardCharsets.UTF_8));

		return ResponseEntity.created(location).body(saved);
	}

	/** Place ids are unique per user, so the place id identifies the saved row. */
	@DeleteMapping("/{placeId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable String placeId) {
		this.savedPlaceService.delete(AuthenticatedUser.requireId(jwt), placeId);
	}

}
