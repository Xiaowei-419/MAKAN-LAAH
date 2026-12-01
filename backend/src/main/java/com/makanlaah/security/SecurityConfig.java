package com.makanlaah.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Baseline API security.
 *
 * <p>Default-deny: only explicitly listed public endpoints are reachable.
 * Supabase JWT validation is added in Phase 6, so no authenticated endpoints
 * exist yet. CORS is configured separately in {@code config.CorsConfig}.</p>
 */
@Configuration
public class SecurityConfig {

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http
			// Stateless JSON API: no CSRF tokens, no server-side sessions.
			.csrf(csrf -> csrf.disable())
			.cors(Customizer.withDefaults())
			.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.authorizeHttpRequests(auth -> auth
				.requestMatchers(HttpMethod.GET, "/api/v1/health", "/api/health").permitAll()
				// TODO(Phase 6): replace denyAll with .authenticated() for user endpoints.
				.anyRequest().denyAll()
			);
		return http.build();
	}

}
