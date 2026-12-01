package com.makanlaah.security;

import java.util.List;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

/**
 * Builds a JWT decoder for Supabase Auth.
 *
 * <p>Supabase publishes the signing keys at
 * {@code <issuer>/.well-known/jwks.json}. Keys are fetched lazily on the first
 * token, so the application still boots when the network is unavailable.</p>
 *
 * <p>Validation performed on every request:</p>
 * <ul>
 *   <li>signature against the project JWKS (RS256 / ES256),</li>
 *   <li>{@code iss} equals the configured issuer,</li>
 *   <li>{@code exp}/{@code nbf} with the default clock skew,</li>
 *   <li>{@code aud} contains {@code authenticated} (Supabase access tokens).</li>
 * </ul>
 */
public final class SupabaseJwtDecoders {

	private SupabaseJwtDecoders() {
	}

	public static JwtDecoder fromIssuer(String issuerUri, String audience) {
		String issuer = issuerUri.trim().replaceAll("/+$", "");

		NimbusJwtDecoder decoder = NimbusJwtDecoder
			.withJwkSetUri(issuer + "/.well-known/jwks.json")
			.build();

		OAuth2TokenValidator<Jwt> validator = new DelegatingOAuth2TokenValidator<>(
			JwtValidators.createDefaultWithIssuer(issuer),
			new JwtClaimValidator<List<String>>(JwtClaimNames.AUD,
				audienceClaim -> audienceClaim != null && audienceClaim.contains(audience)),
			// Only normal signed-in users: rejects service_role/anon tokens.
			new JwtClaimValidator<String>("role", "authenticated"::equals)
		);

		decoder.setJwtValidator(validator);
		return decoder;
	}

}
