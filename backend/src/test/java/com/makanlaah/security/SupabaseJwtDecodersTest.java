package com.makanlaah.security;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;

class SupabaseJwtDecodersTest {

	@Test
	void audienceMayBeAStringOrAList() {
		assertTrue(SupabaseJwtDecoders.matchesAudience("authenticated", "authenticated"));
		assertTrue(SupabaseJwtDecoders.matchesAudience(List.of("authenticated"), "authenticated"));
		assertTrue(SupabaseJwtDecoders.matchesAudience(List.of("other", "authenticated"), "authenticated"));
	}

	@Test
	void wrongOrMissingAudienceFailsClosed() {
		assertFalse(SupabaseJwtDecoders.matchesAudience("anon", "authenticated"));
		assertFalse(SupabaseJwtDecoders.matchesAudience(List.of("anon"), "authenticated"));
		assertFalse(SupabaseJwtDecoders.matchesAudience(null, "authenticated"));
		assertFalse(SupabaseJwtDecoders.matchesAudience(42, "authenticated"));
	}

}
