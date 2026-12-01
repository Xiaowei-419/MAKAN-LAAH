package com.makanlaah.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.makanlaah.dto.PreferencesResponse;
import com.makanlaah.dto.ProfileResponse;
import com.makanlaah.dto.RecordSearchRequest;
import com.makanlaah.dto.SavePlaceRequest;
import com.makanlaah.dto.SavedPlaceListResponse;
import com.makanlaah.dto.UpdatePreferencesRequest;
import com.makanlaah.dto.UpdateProfileRequest;
import com.makanlaah.exception.DuplicateSavedPlaceException;
import com.makanlaah.service.PreferenceService;
import com.makanlaah.service.ProfileService;
import com.makanlaah.service.SavedPlaceService;
import com.makanlaah.service.SearchHistoryService;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;

/**
 * Runs the service layer against the REAL Supabase database.
 *
 * <p>Disabled unless {@code MAKANLAAH_DB_TESTS=true} so ordinary test runs stay
 * database-free. Two temporary {@code auth.users} rows are created as the owner
 * and removed afterwards; their rows cascade away.</p>
 *
 * <p>This proves the things unit tests cannot: JPA mappings against the real
 * schema, the transaction-local {@code app.user_id} setting, RLS isolation,
 * duplicate rejection and jsonb/text[] handling.</p>
 */
@SpringBootTest
@ActiveProfiles("supabase")
@EnabledIfEnvironmentVariable(named = "MAKANLAAH_DB_TESTS", matches = "true")
class UserDataIntegrationTest {

	private static final UUID USER_A = UUID.fromString("11111111-1111-4111-8111-111111111111");

	private static final UUID USER_B = UUID.fromString("22222222-2222-4222-8222-222222222222");

	@Autowired
	private SavedPlaceService savedPlaces;

	@Autowired
	private ProfileService profiles;

	@Autowired
	private PreferenceService preferences;

	@Autowired
	private SearchHistoryService history;

	@Autowired
	private Environment environment;

	@BeforeEach
	void seedUsers() throws Exception {
		runAsOwner("""
				insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
					email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
				values
					('%s', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
						'phase6-a@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
					('%s', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
						'phase6-b@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now())
				on conflict (id) do nothing
				""".formatted(USER_A, USER_B));
	}

	@AfterEach
	void removeUsers() throws Exception {
		runAsOwner("delete from auth.users where id in ('%s', '%s')".formatted(USER_A, USER_B));
	}

	@Test
	void savedPlacesAreScopedAndDuplicatesAreRejected() {
		this.savedPlaces.save(USER_A, new SavePlaceRequest("place-a", "  dinner  "));

		SavedPlaceListResponse listA = this.savedPlaces.list(USER_A);
		assertEquals(1, listA.count());
		assertEquals("place-a", listA.results().getFirst().placeId());
		assertEquals("dinner", listA.results().getFirst().note());

		// RLS + explicit user filter: B must not see A's row.
		assertEquals(0, this.savedPlaces.list(USER_B).count());

		DuplicateSavedPlaceException duplicate = assertThrows(DuplicateSavedPlaceException.class,
			() -> this.savedPlaces.save(USER_A, new SavePlaceRequest("place-a", null)));
		assertEquals("DUPLICATE_SAVED_PLACE", duplicate.code());

		this.savedPlaces.delete(USER_A, "place-a");
		assertEquals(0, this.savedPlaces.list(USER_A).count());
	}

	@Test
	void profilePreferencesAndHistoryAreScoped() {
		ProfileResponse created = this.profiles.getOrCreate(USER_A);
		assertEquals(USER_A, created.id());

		ProfileResponse updated = this.profiles.update(USER_A,
			new UpdateProfileRequest("  Aiman  "));
		assertEquals("Aiman", updated.displayName());

		PreferencesResponse savedPreferences = this.preferences.update(USER_A,
			new UpdatePreferencesRequest(List.of("mamak", "chinese"), new BigDecimal("25.00"),
				1200, List.of("WALK", "DRIVE")));
		assertEquals(List.of("mamak", "chinese"), savedPreferences.preferredFoodTypes());
		assertEquals(new BigDecimal("25.00"), savedPreferences.defaultBudget());
		assertEquals(List.of("WALK", "DRIVE"), savedPreferences.preferredModes());

		PreferencesResponse otherUserPreferences = this.preferences.get(USER_B);
		assertEquals(List.of(), otherUserPreferences.preferredFoodTypes());
		assertNull(otherUserPreferences.defaultBudget());

		this.history.record(USER_A,
			new RecordSearchRequest("nasi kandar near me", Map.of("budget", 2, "openNow", true)));
		assertEquals(1, this.history.recent(USER_A, 20).count());
		assertEquals(0, this.history.recent(USER_B, 20).count());
	}

	private void runAsOwner(String sql) throws Exception {
		String url = this.environment.getRequiredProperty("SUPABASE_MIGRATION_DB_URL");
		String username = this.environment.getRequiredProperty("SUPABASE_MIGRATION_DB_USERNAME");
		String password = this.environment.getRequiredProperty("SUPABASE_MIGRATION_DB_PASSWORD");

		try (Connection connection = DriverManager.getConnection(url, username, password);
				Statement statement = connection.createStatement()) {
			statement.execute(sql);
		}
	}

}
