package com.shopflow.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class CorsPropertiesTest {

    @Test
    void constructor_trimsEntriesAndDropsBlanks() {
        CorsProperties properties = new CorsProperties(
                Arrays.asList("  http://localhost:3000  ", "", "   ", "https://app.shopflow.dev"));

        assertEquals(List.of("http://localhost:3000", "https://app.shopflow.dev"), properties.allowedOrigins());
    }

    @Test
    void constructor_nullList_defaultsToEmptyList() {
        CorsProperties properties = new CorsProperties(null);

        assertTrue(properties.allowedOrigins().isEmpty());
    }
}
