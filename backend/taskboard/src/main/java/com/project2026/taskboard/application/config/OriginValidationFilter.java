package com.project2026.taskboard.application.config;

import java.io.IOException;
import java.util.Set;

import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class OriginValidationFilter extends OncePerRequestFilter {

    // El origen es el dominio, sin la ruta del proyecto
    private static final Set<String> ALLOWED_ORIGINS = Set.of(
            "https://tapulira-afk.github.io");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // 1. Las peticiones preflight (OPTIONS) deben pasar sin validación de Origin
        if (HttpMethod.OPTIONS.matches(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        // 2. Leer la cabecera Origin de la petición
        String requestOrigin = request.getHeader("Origin");

        // 3. Si el Origin no está en la lista blanca, bloquear con 403
        if (requestOrigin == null || !ALLOWED_ORIGINS.contains(requestOrigin)) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.getWriter().write("Request origin is not allowed");
            return;
        }

        // 4. Si es válido, continuar con la petición
        filterChain.doFilter(request, response);
    }
}