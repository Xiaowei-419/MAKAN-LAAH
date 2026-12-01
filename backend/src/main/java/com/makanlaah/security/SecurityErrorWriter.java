package com.makanlaah.security;

import com.makanlaah.dto.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

/**
 * Writes the shared JSON error envelope from inside Spring Security filters,
 * which run before {@code @RestControllerAdvice}.
 */
@Component
public class SecurityErrorWriter {

	private final ObjectMapper objectMapper;

	public SecurityErrorWriter(ObjectMapper objectMapper) {
		this.objectMapper = objectMapper;
	}

	public void write(HttpServletResponse response, HttpServletRequest request, int status,
			String code, String message) throws IOException {
		response.setStatus(status);
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		response.setCharacterEncoding("UTF-8");

		ApiError body = new ApiError(Instant.now(), status, code, message, request.getRequestURI());
		response.getWriter().write(objectMapper.writeValueAsString(body));
	}

}
