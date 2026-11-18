package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import java.util.Map;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Datos para crear una entrada de historial")
public class HistoryRequestDto {

    @Schema(description = "ID de la tarea asociada", example = "1")
    @NotNull(message = "The task ID is required")
    private Long taskId;

    @Schema(description = "Acción realizada", example = "Created Task")
    @NotBlank(message = "The action is mandatory")
    private String action;

    @Schema(description = "Fecha de la acción (opcional)", example = "2026-09-19T10:15:30Z")
    private String actionDate;

    @Schema(description = "Snapshot de los valores de la tarea")
    private Map<String, Object> values;
}