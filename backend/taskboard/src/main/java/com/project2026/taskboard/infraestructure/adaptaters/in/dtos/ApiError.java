package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import java.time.Instant;
import java.util.Map;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Estructura estándar de error de la API")
public record ApiError(

        @Schema(description = "Momento en que se produjo el error", example = "2026-09-19T10:15:30Z") Instant timestamp,

        @Schema(description = "Código HTTP", example = "404") int status,

        @Schema(description = "Descripción del error", example = "Resource not found") String error,

        @Schema(description = "Ruta de la petición", example = "/api/tasks/99") String path,

        @Schema(description = "Errores de validación por campo") Map<String, String> fieldErrors

) {
}