package com.project2026.taskboard.domain.models;

import java.util.Set;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Snapshot del estado de una tarea en un momento dado")
public class TaskSnapshot {

    @Schema(description = "ID de la tarea", example = "1")
    private Long id;

    @Schema(description = "Título de la tarea", example = "Comprar leche")
    private String title;

    @Schema(description = "Descripción de la tarea", example = "Ir al supermercado")
    private String description;

    @Schema(description = "Versión de la tarea", example = "2")
    private Integer version;

    @Schema(description = "Estado de la tarea", example = "TODO")
    private String status;

    @Schema(description = "Fecha de vencimiento", example = "2026-10-01")
    private String dueDate;

    @Schema(description = "Etiquetas asociadas", example = "[\"urgente\", \"casa\"]")
    private Set<String> tags;
}