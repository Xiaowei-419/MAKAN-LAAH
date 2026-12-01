package com.makanlaah.security;

import com.makanlaah.exception.InvalidTokenException;
import java.util.UUID;
import org.springframework.security.oauth2.jwt.Jwt;

/**
 * Turns the verified JWT subject into the user id used by the database.
 *
 * <p>Identity always comes from the signed token. Request bodies and query
 * parameters are never trusted for ownership.</p>
 */
public final class AuthenticatedUser {

	private AuthenticatedUser() {
	}

	public static UUID requireId(Jwt jwt) {
		if (jwt == null) {
			throw new InvalidTokenException("A valid Supabase access token is required.");
		}

		String subject = jwt.getSubject();
		if (subject == null || subject.isBlank()) {
			throw new InvalidTokenException("The access token has no subject.");
		}

		try {
			return UUID.fromString(subject);
		}
		catch (IllegalArgumentException ex) {
			throw new InvalidTokenException("The access token subject is not a valid user id.");
		}
	}

}
