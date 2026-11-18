package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import java.time.Instant;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonFormat;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Representación de una entrada de historial")
public record HistoryResponseDTO(

        @Schema(description = "ID del historial", example = "10") Long id,

        @Schema(description = "ID de la tarea asociada", example = "1") Long taskId,

        @Schema(description = "Acción realizada", example = "Updated") String action,

        @Schema(description = "Fecha de la acción", example = "2026-09-19T10:15:30.000Z") @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss.SSSXXX", timezone = "UTC") Instant actionDate,

        @Schema(description = "Snapshot de los valores de la tarea") Map<String, Object> values) {
}