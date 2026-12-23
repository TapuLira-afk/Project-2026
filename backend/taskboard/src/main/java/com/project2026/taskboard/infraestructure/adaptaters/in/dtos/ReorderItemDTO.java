package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import com.project2026.taskboard.infraestructure.controllers.advice.ValidTaskStatus;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Elemento de reordenación de una tarea en el tablero")
public record ReorderItemDTO(

        @Schema(description = "ID de la tarea", example = "1") Long id,

        @Schema(description = "Nueva posición en el tablero", example = "0") Integer position,

        @Schema(description = "Nuevo estado de la tarea; null conserva el estado actual", example = "In Progress") @ValidTaskStatus String status) {
}