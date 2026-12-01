package com.makanlaah.repository;

import com.makanlaah.entity.SavedPlace;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Every finder filters by {@code userId} as well as relying on RLS. The explicit
 * predicate is defence in depth and keeps intent visible in the code.
 */
public interface SavedPlaceRepository extends JpaRepository<SavedPlace, UUID> {

	List<SavedPlace> findByUserIdOrderByCreatedAtDesc(UUID userId);

	Optional<SavedPlace> findByUserIdAndPlaceId(UUID userId, String placeId);

	boolean existsByUserIdAndPlaceId(UUID userId, String placeId);

}
