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
 * One row per Supabase Auth user. The primary key is the verified JWT subject,
 * so a profile can never be created for a different user by accident.
 */
@Entity
@Table(name = "profiles", schema = "public")
public class Profile {

	@Id
	@Column(name = "id", nullable = false, updatable = false)
	private UUID id;

	@JdbcTypeCode(SqlTypes.LONGVARCHAR)
	@Column(name = "display_name", columnDefinition = "text")
	private String displayName;

	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	protected Profile() {
	}

	public Profile(UUID id, String displayName, OffsetDateTime createdAt) {
		this.id = id;
		this.displayName = displayName;
		this.createdAt = createdAt;
	}

	public UUID getId() {
		return this.id;
	}

	public String getDisplayName() {
		return this.displayName;
	}

	public void setDisplayName(String displayName) {
		this.displayName = displayName;
	}

	public OffsetDateTime getCreatedAt() {
		return this.createdAt;
	}

}
