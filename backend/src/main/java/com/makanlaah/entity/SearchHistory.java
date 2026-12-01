package com.makanlaah.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * A recorded search. {@code user_id} is nullable in the schema so guest searches
 * can be stored later (Phase 9+); this Phase 6 entity only writes rows for
 * signed-in users.
 */
@Entity
@Table(name = "search_history", schema = "public")
public class SearchHistory {

	@Id
	@Column(name = "id", nullable = false, updatable = false)
	private UUID id;

	@Column(name = "user_id", updatable = false)
	private UUID userId;

	@JdbcTypeCode(SqlTypes.LONGVARCHAR)
	@Column(name = "search_label", nullable = false, columnDefinition = "text")
	private String searchLabel;

	@JdbcTypeCode(SqlTypes.JSON)
	@Column(name = "selected_filters", nullable = false, columnDefinition = "jsonb")
	private Map<String, Object> selectedFilters = new LinkedHashMap<>();

	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	protected SearchHistory() {
	}

	public SearchHistory(UUID id, UUID userId, String searchLabel, Map<String, Object> selectedFilters,
			OffsetDateTime createdAt) {
		this.id = id;
		this.userId = userId;
		this.searchLabel = searchLabel;
		this.selectedFilters = selectedFilters == null ? new LinkedHashMap<>() : selectedFilters;
		this.createdAt = createdAt;
	}

	public UUID getId() {
		return this.id;
	}

	public UUID getUserId() {
		return this.userId;
	}

	public String getSearchLabel() {
		return this.searchLabel;
	}

	public Map<String, Object> getSelectedFilters() {
		return this.selectedFilters;
	}

	public OffsetDateTime getCreatedAt() {
		return this.createdAt;
	}

}
