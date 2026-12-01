package com.makanlaah.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.makanlaah.exception.InvalidTokenException;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

class AuthenticatedUserTest {

	@Test
	void readsTheUuidFromTheSubject() {
		UUID userId = UUID.randomUUID();
		Jwt jwt = Jwt.withTokenValue("token").header("alg", "none").subject(userId.toString()).build();

		assertEquals(userId, AuthenticatedUser.requireId(jwt));
	}

	@Test
	void rejectsAMissingSubject() {
		Jwt jwt = Jwt.withTokenValue("token").header("alg", "none").claim("role", "authenticated").build();

		assertThrows(InvalidTokenException.class, () -> AuthenticatedUser.requireId(jwt));
	}

	@Test
	void rejectsANonUuidSubject() {
		Jwt jwt = Jwt.withTokenValue("token").header("alg", "none").subject("not-a-uuid").build();

		assertThrows(InvalidTokenException.class, () -> AuthenticatedUser.requireId(jwt));
	}

	@Test
	void rejectsANullPrincipal() {
		assertThrows(InvalidTokenException.class, () -> AuthenticatedUser.requireId(null));
	}

}
