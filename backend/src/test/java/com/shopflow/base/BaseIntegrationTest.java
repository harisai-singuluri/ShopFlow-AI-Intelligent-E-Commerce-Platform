package com.shopflow.base;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
public abstract class BaseIntegrationTest {

    public static final String TEST_JWT_ISSUER = "shopflow";
    public static final String TEST_JWT_SECRET = "shopflow-integration-test-hmac-sha256-signing-key-2026";
    public static final long TEST_JWT_EXPIRATION_SECONDS = 3600L;

    @Container
    static final PostgreSQLContainer<?> POSTGRES_CONTAINER =
            new PostgreSQLContainer<>("postgres:15-alpine")
                    .withDatabaseName("shopflow_test")
                    .withUsername("shopflow_test_user")
                    .withPassword("shopflow_test_password");

    @DynamicPropertySource
    static void registerDatasourceProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES_CONTAINER::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES_CONTAINER::getUsername);
        registry.add("spring.datasource.password", POSTGRES_CONTAINER::getPassword);
        registry.add("app.security.jwt.issuer", () -> TEST_JWT_ISSUER);
        registry.add("app.security.jwt.secret", () -> TEST_JWT_SECRET);
        registry.add("app.security.jwt.expiration-seconds", () -> TEST_JWT_EXPIRATION_SECONDS);
    }
}
