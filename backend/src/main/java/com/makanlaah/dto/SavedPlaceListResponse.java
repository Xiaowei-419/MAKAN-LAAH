package com.makanlaah.dto;

import java.util.List;

public record SavedPlaceListResponse(List<SavedPlaceResponse> results, int count) {

	public static SavedPlaceListResponse of(List<SavedPlaceResponse> results) {
		return new SavedPlaceListResponse(List.copyOf(results), results.size());
	}

}
