package com.makanlaah.service;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.ProfileResponse;
import com.makanlaah.dto.UpdateProfileRequest;
import com.makanlaah.entity.Profile;
import com.makanlaah.repository.ProfileRepository;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiresDatabase
public class ProfileService {

	private final ProfileRepository profiles;
	private final UserScope userScope;

	public ProfileService(ProfileRepository profiles, UserScope userScope) {
		this.profiles = profiles;
		this.userScope = userScope;
	}

	/**
	 * First authenticated call bootstraps the profile row. The id is always the
	 * verified token subject.
	 */
	@Transactional
	public ProfileResponse getOrCreate(UUID userId) {
		this.userScope.apply(userId);

		Profile profile = this.profiles.findById(userId)
			.orElseGet(() -> this.profiles.save(new Profile(userId, null, now())));

		return toResponse(profile);
	}

	@Transactional
	public ProfileResponse update(UUID userId, UpdateProfileRequest request) {
		this.userScope.apply(userId);

		Profile profile = this.profiles.findById(userId)
			.orElseGet(() -> new Profile(userId, null, now()));
		profile.setDisplayName(normalize(request.displayName()));

		return toResponse(this.profiles.save(profile));
	}

	private static ProfileResponse toResponse(Profile profile) {
		return new ProfileResponse(profile.getId(), profile.getDisplayName(), profile.getCreatedAt());
	}

	private static String normalize(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}

	private static OffsetDateTime now() {
		return OffsetDateTime.now(ZoneOffset.UTC);
	}

}
