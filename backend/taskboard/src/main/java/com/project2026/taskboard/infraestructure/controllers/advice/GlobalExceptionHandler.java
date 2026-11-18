package com.project2026.taskboard.infraestructure.controllers.advice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.ApiError;

import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.OptimisticLockException;
import jakarta.servlet.http.HttpServletRequest;

/**
 * Manejo global de errores:
 * - Centraliza respuestas de error
 * - Evita ensuciar controllers
 */

@RestControllerAdvice
public class GlobalExceptionHandler {

    // --- VALIDACIÓN DE @Valid ---
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> errors = ex.getBindingResult().getFieldErrors()
                .stream()
                .filter(Objects::nonNull)
                .collect(Collectors.toMap(
                        fe -> fe.getField(),
                        fe -> fe.getDefaultMessage(),
                        (a, b) -> a,
                        LinkedHashMap::new));

        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Validation failed",
                request.getRequestURI(),
                errors);

        return ResponseEntity.badRequest().body(body);
    }

    // --- CONFLICTO DE CONCURRENCIA (ETag / @Version) ---
    @ExceptionHandler(OptimisticLockException.class)
    public ResponseEntity<ApiError> handleOptimisticLock(OptimisticLockException ex, HttpServletRequest request) {
        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.PRECONDITION_FAILED.value(),
                "The resource was modified by another user. Please recharge and try again.",
                request.getRequestURI(),
                Map.of("error", ex.getMessage()));
        return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED).body(body);
    }

    // --- RECURSO NO ENCONTRADO ---
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ApiError> handleEntityNotFound(EntityNotFoundException ex, HttpServletRequest request) {
        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.NOT_FOUND.value(),
                "Resource not found",
                request.getRequestURI(),
                Map.of("error", ex.getMessage()));
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    // --- EXCEPCIONES CON CÓDIGO HTTP PERSONALIZADO (ResponseStatusException) ---
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiError> handleResponseStatus(ResponseStatusException ex, HttpServletRequest request) {
        HttpStatus status = (HttpStatus) ex.getStatusCode();
        String reason = ex.getReason() != null ? ex.getReason() : status.getReasonPhrase();
        ApiError body = new ApiError(
                Instant.now(),
                status.value(),
                reason,
                request.getRequestURI(),
                Map.of("error", reason)); // <-- Cambiado de ex.getMessage() a reason
        return ResponseEntity.status(status).body(body);
    }

    // --- CUALQUIER OTRA EXCEPCIÓN NO MANEJADA ---
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGenericException(Exception ex, HttpServletRequest request) {
        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "Internal server error",
                request.getRequestURI(),
                Map.of("error", ex.getMessage()));
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}