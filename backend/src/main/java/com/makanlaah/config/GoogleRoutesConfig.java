package com.makanlaah.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/**
 * Builds the RestClient used for Google Routes API calls.
 *
 * <p>It is separate from the Places client so each provider has its own timeout
 * budget and tests can bind a {@code MockRestServiceServer} to the same
 * builder.</p>
 */
@Configuration
@EnableConfigurationProperties(GoogleRoutesProperties.class)
public class GoogleRoutesConfig {

	@Bean
	RestClient googleRoutesRestClient(GoogleRoutesProperties properties) {
		SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
		requestFactory.setConnectTimeout(properties.connectTimeout());
		requestFactory.setReadTimeout(properties.readTimeout());

		return RestClient.builder()
			.baseUrl(properties.baseUrl())
			.requestFactory(requestFactory)
			.build();
	}

}
