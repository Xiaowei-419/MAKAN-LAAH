package com.makanlaah.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * A place the signed-in user saved. {@code UNIQUE (user_id, place_id)} and RLS
 * both live in the database, so duplicates and cross-user writes fail there
 * even if the service layer is bypassed.
 */
@Entity
@Table(name = "saved_places", schema = "public")
public class SavedPlace {

	@Id
	@Column(name = "id", nullable = false, updatable = false)
	private UUID id;

	@Column(name = "user_id", nullable = false, updatable = false)
	private UUID userId;

	@JdbcTypeCode(SqlTypes.LONGVARCHAR)
	@Column(name = "place_id", nullable = false, columnDefinition = "text")
	private String placeId;

	@JdbcTypeCode(SqlTypes.LONGVARCHAR)
	@Column(name = "note", columnDefinition = "text")
	private String note;

	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	protected SavedPlace() {
	}

	public SavedPlace(UUID id, UUID userId, String placeId, String note, OffsetDateTime createdAt) {
		this.id = id;
		this.userId = userId;
		this.placeId = placeId;
		this.note = note;
		this.createdAt = createdAt;
	}

	public UUID getId() {
		return this.id;
	}

	public UUID getUserId() {
		return this.userId;
	}

	public String getPlaceId() {
		return this.placeId;
	}

	public String getNote() {
		return this.note;
	}

	public OffsetDateTime getCreatedAt() {
		return this.createdAt;
	}

}
