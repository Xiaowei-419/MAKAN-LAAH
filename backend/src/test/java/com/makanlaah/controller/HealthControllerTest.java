package com.makanlaah.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;
import com.makanlaah.dto.HealthResponse;

class HealthControllerTest {

	@Test
	void healthReportsOkAndServiceName() {
		HealthController controller = new HealthController("0.0.1-SNAPSHOT");

		HealthResponse response = controller.health();

		assertEquals("ok", response.status());
		assertEquals("makan-laah-api", response.service());
		assertEquals("0.0.1-SNAPSHOT", response.version());
		assertNotNull(response.timestamp());
	}

}
