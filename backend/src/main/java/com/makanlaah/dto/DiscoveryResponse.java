package com.makanlaah.dto;

import java.util.List;

/** Results of a nearby or discovery search. */
public record DiscoveryResponse(List<PlaceSummary> results, int count) {

	public static DiscoveryResponse of(List<PlaceSummary> results) {
		List<PlaceSummary> copy = List.copyOf(results);
		return new DiscoveryResponse(copy, copy.size());
	}

}
