package com.makanlaah.security;

import java.util.Collection;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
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
			// Supabase projects sign with RS256 (legacy) or ES256 (current).
			// The default builder only allows RS256, which rejects ES256 tokens.
			.jwsAlgorithms(algorithms -> {
				algorithms.add(SignatureAlgorithm.RS256);
				algorithms.add(SignatureAlgorithm.ES256);
			})
			.build();

		OAuth2TokenValidator<Jwt> audienceValidator = jwt -> {
			Object audienceClaim = jwt.getClaims().get(JwtClaimNames.AUD);
			if (matchesAudience(audienceClaim, audience)) {
				return OAuth2TokenValidatorResult.success();
			}
			return OAuth2TokenValidatorResult.failure(new OAuth2Error(
				"invalid_token", "The token audience is not valid.", null));
		};

		OAuth2TokenValidator<Jwt> validator = new DelegatingOAuth2TokenValidator<>(
			JwtValidators.createDefaultWithIssuer(issuer),
			audienceValidator,
			// Only normal signed-in users: rejects service_role/anon tokens.
			new JwtClaimValidator<String>("role", "authenticated"::equals)
		);

		decoder.setJwtValidator(validator);
		return decoder;
	}

	/**
	 * Supabase access tokens may encode {@code aud} either as a string or as a
	 * list. Accept both; anything else fails closed.
	 */
	static boolean matchesAudience(Object claim, String audience) {
		if (claim instanceof String value) {
			return value.equals(audience);
		}
		if (claim instanceof Collection<?> values) {
			return values.contains(audience);
		}
		return false;
	}

}
