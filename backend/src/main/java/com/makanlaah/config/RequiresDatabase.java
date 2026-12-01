package com.makanlaah.config;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

/**
 * Marks beans that need a configured JDBC DataSource.
 *
 * <p>The default application profile is deliberately database-free so the health
 * endpoint and guest discovery work with no credentials. Only the
 * {@code supabase} profile sets {@code spring.datasource.url}; these beans are
 * therefore created only when a database is actually configured.</p>
 */
@Target({ ElementType.TYPE, ElementType.METHOD })
@Retention(RetentionPolicy.RUNTIME)
@Documented
@ConditionalOnProperty(prefix = "spring.datasource", name = "url")
public @interface RequiresDatabase {
}
