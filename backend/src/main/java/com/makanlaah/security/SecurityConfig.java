package com.makanlaah.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * API security.
 *
 * <p>Default-deny: health, guest discovery and place details are reachable without
 * a token. Every other {@code /api/v1/**} path needs a Supabase access token that
 * passes {@link SupabaseJwtDecoders} validation.</p>
 *
 * <p>When {@code app.security.jwt.issuer-uri} is blank (database-free default
 * profile), no resource server is configured and protected paths stay closed.
 * The app still boots so the health endpoint works.</p>
 */
@Configuration
public class SecurityConfig {

	private final SecurityErrorWriter errorWriter;

	public SecurityConfig(SecurityErrorWriter errorWriter) {
		this.errorWriter = errorWriter;
	}

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http,
			@Value("${app.security.jwt.issuer-uri:}") String issuerUri,
			@Value("${app.security.jwt.audience:authenticated}") String audience) throws Exception {

		http
			// Stateless JSON API: no CSRF tokens, no server-side sessions.
			.csrf(AbstractHttpConfigurer::disable)
			.cors(Customizer.withDefaults())
			.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.authorizeHttpRequests(auth -> auth
				.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
				.requestMatchers(HttpMethod.GET, "/api/v1/health", "/api/health").permitAll()
				// Guest discovery: browsing must work without an account.
				.requestMatchers(HttpMethod.POST, "/api/v1/discovery").permitAll()
				.requestMatchers(HttpMethod.POST, "/api/v1/routes/compare").permitAll()
				.requestMatchers(HttpMethod.POST, "/api/v1/recommendations").permitAll()
				.requestMatchers(HttpMethod.GET, "/api/v1/places/**").permitAll()
				.requestMatchers("/error").permitAll()
				.requestMatchers("/api/v1/**").authenticated()
				.anyRequest().denyAll())
			.exceptionHandling(errors -> errors
				.authenticationEntryPoint((request, response, exception) -> errorWriter.write(
					response, request, 401, "UNAUTHORIZED",
					"A valid Supabase access token is required."))
				.accessDeniedHandler((request, response, exception) -> errorWriter.write(
					response, request, 403, "FORBIDDEN",
					"You do not have access to this resource.")));

		if (issuerUri != null && !issuerUri.isBlank()) {
			JwtDecoder decoder = SupabaseJwtDecoders.fromIssuer(issuerUri, audience);
			http.oauth2ResourceServer(oauth -> oauth
				.jwt(jwt -> jwt.decoder(decoder))
				.authenticationEntryPoint((request, response, exception) -> errorWriter.write(
					response, request, 401, "UNAUTHORIZED",
					"A valid Supabase access token is required.")));
		}

		return http.build();
	}

}
