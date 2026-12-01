package com.makanlaah.dto;

import java.util.List;

public record SearchHistoryListResponse(List<SearchHistoryResponse> results, int count) {

	public static SearchHistoryListResponse of(List<SearchHistoryResponse> results) {
		return new SearchHistoryListResponse(List.copyOf(results), results.size());
	}

}
