package com.project2026.taskboard.application.config;

import java.io.IOException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class OriginValidationFilter extends OncePerRequestFilter {

    private final Set<String> allowedOrigins;

    private static final Set<String> EXCLUDED_PATHS = Set.of("/actuator/health");

    public OriginValidationFilter(
            @Value("${app.cors.allowed-origins}") List<String> origins) {
        this.allowedOrigins = origins.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // OPTIONS → lo gestiona CorsFilter; /actuator/health → sin Origin (k8s/LB)
        return HttpMethod.OPTIONS.matches(request.getMethod())
                || EXCLUDED_PATHS.contains(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {

        String origin = request.getHeader("Origin");

        if (origin == null || !allowedOrigins.contains(origin)) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"origin_not_allowed\"}");
            return;
        }
        chain.doFilter(request, response);
    }
}