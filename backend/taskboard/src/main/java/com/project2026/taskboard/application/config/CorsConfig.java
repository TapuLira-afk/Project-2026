package com.project2026.taskboard.application.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        // Origen de tu frontend en GitHub Pages (sin barra final)
        config.setAllowedOrigins(List.of("https://tapulira-afk.github.io"));
        // Métodos permitidos, incluyendo OPTIONS para el preflight
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        // Cabeceras permitidas (content-type, if-match, etc.)
        config.setAllowedHeaders(List.of("*"));
        // Cabeceras expuestas (si necesitas leer ETag desde Angular)
        config.setExposedHeaders(List.of("ETag"));
        // Si no usas cookies/sesiones, puedes dejarlo en false
        config.setAllowCredentials(false);
        // Tiempo de caché del preflight (1 hora)
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}