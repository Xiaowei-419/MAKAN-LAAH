package com.makanlaah.service;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.SavePlaceRequest;
import com.makanlaah.dto.SavedPlaceListResponse;
import com.makanlaah.dto.SavedPlaceResponse;
import com.makanlaah.entity.SavedPlace;
import com.makanlaah.exception.DuplicateSavedPlaceException;
import com.makanlaah.exception.ResourceNotFoundException;
import com.makanlaah.repository.SavedPlaceRepository;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiresDatabase
public class SavedPlaceService {

	private final SavedPlaceRepository savedPlaces;
	private final UserScope userScope;

	public SavedPlaceService(SavedPlaceRepository savedPlaces, UserScope userScope) {
		this.savedPlaces = savedPlaces;
		this.userScope = userScope;
	}

	@Transactional(readOnly = true)
	public SavedPlaceListResponse list(UUID userId) {
		this.userScope.apply(userId);

		List<SavedPlaceResponse> results = this.savedPlaces
			.findByUserIdOrderByCreatedAtDesc(userId)
			.stream()
			.map(SavedPlaceService::toResponse)
			.toList();

		return SavedPlaceListResponse.of(results);
	}

	@Transactional
	public SavedPlaceResponse save(UUID userId, SavePlaceRequest request) {
		this.userScope.apply(userId);

		String placeId = request.placeId().trim();
		if (this.savedPlaces.existsByUserIdAndPlaceId(userId, placeId)) {
			throw new DuplicateSavedPlaceException(placeId);
		}

		SavedPlace place = new SavedPlace(UUID.randomUUID(), userId, placeId,
			normalizeNote(request.note()), OffsetDateTime.now(ZoneOffset.UTC));

		try {
			this.savedPlaces.saveAndFlush(place);
		}
		catch (DataIntegrityViolationException exception) {
			// Two concurrent requests can both pass the exists() check; the
			// database unique constraint is the final arbiter. Do not query again
			// here: PostgreSQL aborts the transaction after the violation.
			if (isUniqueViolation(exception)) {
				throw new DuplicateSavedPlaceException(placeId);
			}
			throw exception;
		}

		return toResponse(place);
	}

	/** Place ids are unique per user, so a place id identifies the saved row. */
	@Transactional
	public void delete(UUID userId, String placeId) {
		this.userScope.apply(userId);

		SavedPlace place = this.savedPlaces.findByUserIdAndPlaceId(userId, placeId.trim())
			.orElseThrow(() -> new ResourceNotFoundException("Saved place not found."));

		this.savedPlaces.delete(place);
	}

	private static SavedPlaceResponse toResponse(SavedPlace place) {
		return new SavedPlaceResponse(place.getId(), place.getPlaceId(), place.getNote(),
			place.getCreatedAt());
	}

	private static String normalizeNote(String note) {
		if (note == null) {
			return null;
		}
		String trimmed = note.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}

	private static boolean isUniqueViolation(Throwable throwable) {
		Throwable cause = throwable;
		while (cause != null) {
			if (cause instanceof SQLException sqlException
					&& "23505".equals(sqlException.getSQLState())) {
				return true;
			}
			cause = cause.getCause();
		}
		return false;
	}

}
