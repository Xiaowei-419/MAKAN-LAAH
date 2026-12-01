package com.makanlaah.service;

import com.makanlaah.config.RequiresDatabase;
import jakarta.persistence.EntityManager;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Sets the fail-closed {@code app.user_id} session variable for the current
 * transaction.
 *
 * <p>The database role {@code makanlaah_app} has RLS policies that only allow
 * rows whose owner equals this setting. {@code set_config(..., true)} is
 * transaction-local, so a pooled connection cannot leak one user's identity into
 * the next request.</p>
 *
 * <p>The native query runs through the JPA {@link EntityManager}, which
 * guarantees it uses the same connection as the repository calls that follow.</p>
 */
@Component
@RequiresDatabase
public class UserScope {

	private final EntityManager entityManager;

	public UserScope(EntityManager entityManager) {
		this.entityManager = entityManager;
	}

	public void apply(UUID userId) {
		Objects.requireNonNull(userId, "userId");

		if (!TransactionSynchronizationManager.isActualTransactionActive()) {
			throw new IllegalStateException("app.user_id must be set inside a transaction");
		}

		this.entityManager
			.createNativeQuery("select set_config('app.user_id', :userId, true)")
			.setParameter("userId", userId.toString())
			.getSingleResult();
	}

}
