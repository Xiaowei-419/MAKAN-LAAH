package com.makanlaah.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Per-user discovery defaults. A missing row means "no explicit preferences";
 * the API returns empty defaults rather than inventing values.
 */
@Entity
@Table(name = "user_preferences", schema = "public")
public class UserPreferences {

	@Id
	@Column(name = "user_id", nullable = false, updatable = false)
	private UUID userId;

	@JdbcTypeCode(SqlTypes.ARRAY)
	@Column(name = "preferred_food_types", nullable = false, columnDefinition = "text[]")
	private String[] preferredFoodTypes = new String[0];

	@Column(name = "default_budget", precision = 10, scale = 2)
	private BigDecimal defaultBudget;

	@Column(name = "max_radius_m")
	private Integer maxRadiusM;

	@JdbcTypeCode(SqlTypes.ARRAY)
	@Column(name = "preferred_modes", nullable = false, columnDefinition = "text[]")
	private String[] preferredModes = new String[0];

	@Column(name = "updated_at", nullable = false)
	private OffsetDateTime updatedAt;

	protected UserPreferences() {
	}

	public UserPreferences(UUID userId) {
		this.userId = userId;
	}

	public UUID getUserId() {
		return this.userId;
	}

	public String[] getPreferredFoodTypes() {
		return this.preferredFoodTypes;
	}

	public void setPreferredFoodTypes(String[] preferredFoodTypes) {
		this.preferredFoodTypes = preferredFoodTypes == null ? new String[0] : preferredFoodTypes;
	}

	public BigDecimal getDefaultBudget() {
		return this.defaultBudget;
	}

	public void setDefaultBudget(BigDecimal defaultBudget) {
		this.defaultBudget = defaultBudget;
	}

	public Integer getMaxRadiusM() {
		return this.maxRadiusM;
	}

	public void setMaxRadiusM(Integer maxRadiusM) {
		this.maxRadiusM = maxRadiusM;
	}

	public String[] getPreferredModes() {
		return this.preferredModes;
	}

	public void setPreferredModes(String[] preferredModes) {
		this.preferredModes = preferredModes == null ? new String[0] : preferredModes;
	}

	public OffsetDateTime getUpdatedAt() {
		return this.updatedAt;
	}

	public void setUpdatedAt(OffsetDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

}
