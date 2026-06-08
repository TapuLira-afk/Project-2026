package com.project2026.taskboard.exception;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Manejo global de errores:
 * - Centraliza respuestas de error
 * - Evita ensuciar controllers
 */

@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Cuando falla @Valid en un @RequestBody, Spring lanza
     * MethodArgumentNotValidException.
     * Aquí lo transformamos en un 400 con un JSON claro para el cliente.
     */
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest request) {

        // Versión con streams:
        // - tomamos los FieldError
        // - los convertimos a Map<campo, mensaje>
        // - si hay duplicados, nos quedamos con el primero

        Map<String, String> errors = ex.getBindingResult().getFieldErrors()
                .stream()
                .collect(Collectors.toMap(FieldError::getField,
                        FieldError::getDefaultMessage,
                        (a, b) -> a,
                        LinkedHashMap::new));

        ApiError body = new ApiError(Instant.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Validation failed",
                request.getRequestURI(),
                errors);

        return ResponseEntity.badRequest().body(body);

    }
}