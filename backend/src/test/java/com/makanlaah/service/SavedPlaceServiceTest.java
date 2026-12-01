package com.makanlaah.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.makanlaah.dto.SavePlaceRequest;
import com.makanlaah.dto.SavedPlaceListResponse;
import com.makanlaah.dto.SavedPlaceResponse;
import com.makanlaah.entity.SavedPlace;
import com.makanlaah.exception.DuplicateSavedPlaceException;
import com.makanlaah.exception.ResourceNotFoundException;
import com.makanlaah.repository.SavedPlaceRepository;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

@ExtendWith(MockitoExtension.class)
class SavedPlaceServiceTest {

	@Mock
	private SavedPlaceRepository repository;

	@Mock
	private UserScope userScope;

	@InjectMocks
	private SavedPlaceService service;

	@Test
	void savingAnExistingPlaceIsRejectedBeforeWriting() {
		UUID userId = UUID.randomUUID();
		when(repository.existsByUserIdAndPlaceId(userId, "place-1")).thenReturn(true);

		assertThrows(DuplicateSavedPlaceException.class,
			() -> this.service.save(userId, new SavePlaceRequest(" place-1 ", null)));

		verify(this.userScope).apply(userId);
		verify(repository, never()).saveAndFlush(any(SavedPlace.class));
	}

	@Test
	void savingTrimsThePlaceIdAndNote() {
		UUID userId = UUID.randomUUID();
		when(repository.existsByUserIdAndPlaceId(userId, "place-1")).thenReturn(false);
		when(repository.saveAndFlush(any(SavedPlace.class)))
			.thenAnswer(invocation -> invocation.getArgument(0));

		SavedPlaceResponse response = this.service
			.save(userId, new SavePlaceRequest("  place-1  ", "  dinner spot  "));

		assertEquals("place-1", response.placeId());
		assertEquals("dinner spot", response.note());
		assertEquals(userId, capturedSavedPlace().getUserId());
	}

	@Test
	void blankNoteIsStoredAsNull() {
		UUID userId = UUID.randomUUID();
		when(repository.existsByUserIdAndPlaceId(userId, "place-1")).thenReturn(false);
		when(repository.saveAndFlush(any(SavedPlace.class)))
			.thenAnswer(invocation -> invocation.getArgument(0));

		SavedPlaceResponse response = this.service
			.save(userId, new SavePlaceRequest("place-1", "   "));

		assertNull(response.note());
	}

	@Test
	void deletingAMissingPlaceReturnsNotFound() {
		UUID userId = UUID.randomUUID();
		when(repository.findByUserIdAndPlaceId(userId, "missing")).thenReturn(Optional.empty());

		assertThrows(ResourceNotFoundException.class, () -> this.service.delete(userId, "missing"));
	}

	@Test
	void aConcurrentDuplicateIsMappedToConflict() {
		UUID userId = UUID.randomUUID();
		when(repository.existsByUserIdAndPlaceId(userId, "place-1")).thenReturn(false);
		when(repository.saveAndFlush(any(SavedPlace.class)))
			.thenThrow(new DataIntegrityViolationException("duplicate",
				new java.sql.SQLException("duplicate key", "23505")));

		assertThrows(DuplicateSavedPlaceException.class,
			() -> this.service.save(userId, new SavePlaceRequest("place-1", null)));
	}

	@Test
	void otherIntegrityFailuresAreNotReportedAsDuplicates() {
		UUID userId = UUID.randomUUID();
		when(repository.existsByUserIdAndPlaceId(userId, "place-1")).thenReturn(false);
		when(repository.saveAndFlush(any(SavedPlace.class)))
			.thenThrow(new DataIntegrityViolationException("foreign key",
				new java.sql.SQLException("fk", "23503")));

		assertThrows(DataIntegrityViolationException.class,
			() -> this.service.save(userId, new SavePlaceRequest("place-1", null)));
	}

	@Test
	void listingUsesTheScopedQuery() {
		UUID userId = UUID.randomUUID();
		SavedPlace place = new SavedPlace(UUID.randomUUID(), userId, "place-1", null,
			OffsetDateTime.now(ZoneOffset.UTC));
		when(repository.findByUserIdOrderByCreatedAtDesc(userId)).thenReturn(List.of(place));

		SavedPlaceListResponse response = this.service.list(userId);

		assertEquals(1, response.count());
		assertEquals("place-1", response.results().getFirst().placeId());
		verify(this.userScope).apply(userId);
	}

	private SavedPlace capturedSavedPlace() {
		ArgumentCaptor<SavedPlace> captor = ArgumentCaptor.forClass(SavedPlace.class);
		verify(this.repository).saveAndFlush(captor.capture());
		return captor.getValue();
	}

}
