package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import java.util.List;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.TaskStatus;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Representación de una tarea")
public record TaskResponseDTO(

        @Schema(description = "ID de la tarea", example = "1") Long id,

        @Schema(description = "Título de la tarea", example = "Comprar leche") String title,

        @Schema(description = "Descripción de la tarea", example = "Ir al supermercado") String description,

        @Schema(description = "Estado de la tarea", example = "TODO") TaskStatus status,

        @Schema(description = "Versión de la tarea (usada para ETag)", example = "3") Integer version,

        @Schema(description = "Posición de la tarea en el tablero", example = "2") Integer position,

        @Schema(description = "Fecha de vencimiento", example = "2026-10-01") String dueDate,

        @Schema(description = "Etiquetas asociadas") List<Tag> tag) {
}