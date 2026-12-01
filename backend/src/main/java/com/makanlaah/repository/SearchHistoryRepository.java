package com.makanlaah.repository;

import com.makanlaah.entity.SearchHistory;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SearchHistoryRepository extends JpaRepository<SearchHistory, UUID> {

	List<SearchHistory> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

}
