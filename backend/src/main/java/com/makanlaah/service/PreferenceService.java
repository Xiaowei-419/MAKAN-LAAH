package com.makanlaah.service;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.PreferencesResponse;
import com.makanlaah.dto.UpdatePreferencesRequest;
import com.makanlaah.entity.UserPreferences;
import com.makanlaah.repository.UserPreferencesRepository;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiresDatabase
public class PreferenceService {

	private final UserPreferencesRepository preferences;
	private final UserScope userScope;

	public PreferenceService(UserPreferencesRepository preferences, UserScope userScope) {
		this.preferences = preferences;
		this.userScope = userScope;
	}

	@Transactional(readOnly = true)
	public PreferencesResponse get(UUID userId) {
		this.userScope.apply(userId);

		return this.preferences.findById(userId)
			.map(PreferenceService::toResponse)
			.orElseGet(() -> new PreferencesResponse(userId, List.of(), null, null, List.of(), null));
	}

	@Transactional
	public PreferencesResponse update(UUID userId, UpdatePreferencesRequest request) {
		this.userScope.apply(userId);

		UserPreferences entity = this.preferences.findById(userId)
			.orElseGet(() -> new UserPreferences(userId));

		entity.setPreferredFoodTypes(toArray(request.preferredFoodTypes()));
		entity.setDefaultBudget(request.defaultBudget());
		entity.setMaxRadiusM(request.maxRadiusM());
		entity.setPreferredModes(toArray(request.preferredModes()));
		entity.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));

		return toResponse(this.preferences.save(entity));
	}

	private static PreferencesResponse toResponse(UserPreferences entity) {
		return new PreferencesResponse(
			entity.getUserId(),
			List.of(entity.getPreferredFoodTypes()),
			entity.getDefaultBudget(),
			entity.getMaxRadiusM(),
			List.of(entity.getPreferredModes()),
			entity.getUpdatedAt());
	}

	private static String[] toArray(List<String> values) {
		if (values == null) {
			return new String[0];
		}
		return values.stream()
			.filter(value -> value != null && !value.isBlank())
			.map(String::trim)
			.toArray(String[]::new);
	}

}
