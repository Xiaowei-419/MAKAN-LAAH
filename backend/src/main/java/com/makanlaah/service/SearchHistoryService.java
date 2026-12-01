package com.makanlaah.service;

import com.makanlaah.config.RequiresDatabase;
import com.makanlaah.dto.RecordSearchRequest;
import com.makanlaah.dto.SearchHistoryListResponse;
import com.makanlaah.dto.SearchHistoryResponse;
import com.makanlaah.entity.SearchHistory;
import com.makanlaah.repository.SearchHistoryRepository;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiresDatabase
public class SearchHistoryService {

	private static final int MAX_RESULTS = 50;

	private final SearchHistoryRepository history;
	private final UserScope userScope;

	public SearchHistoryService(SearchHistoryRepository history, UserScope userScope) {
		this.history = history;
		this.userScope = userScope;
	}

	@Transactional(readOnly = true)
	public SearchHistoryListResponse recent(UUID userId, int limit) {
		this.userScope.apply(userId);

		int pageSize = Math.min(Math.max(limit, 1), MAX_RESULTS);
		List<SearchHistoryResponse> results = this.history
			.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, pageSize))
			.stream()
			.map(SearchHistoryService::toResponse)
			.toList();

		return SearchHistoryListResponse.of(results);
	}

	@Transactional
	public SearchHistoryResponse record(UUID userId, RecordSearchRequest request) {
		this.userScope.apply(userId);

		Map<String, Object> filters = request.selectedFilters() == null
			? new LinkedHashMap<>()
			: new LinkedHashMap<>(request.selectedFilters());

		SearchHistory entry = new SearchHistory(UUID.randomUUID(), userId,
			request.searchLabel().trim(), filters, OffsetDateTime.now(ZoneOffset.UTC));

		return toResponse(this.history.saveAndFlush(entry));
	}

	private static SearchHistoryResponse toResponse(SearchHistory entry) {
		return new SearchHistoryResponse(entry.getId(), entry.getSearchLabel(),
			entry.getSelectedFilters(), entry.getCreatedAt());
	}

}
