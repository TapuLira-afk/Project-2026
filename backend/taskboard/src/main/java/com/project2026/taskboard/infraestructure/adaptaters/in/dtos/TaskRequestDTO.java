package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import java.time.LocalDate;
import java.util.List;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.infraestructure.controllers.advice.ValidTaskStatus;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Datos para crear o actualizar una tarea")
public record TaskRequestDTO(

                @Schema(description = "Título de la tarea", example = "Comprar leche", minLength = 1, maxLength = 20) @NotBlank(message = "Title is required") @Size(min = 1, max = 20, message = "Title must be between 1 and 20 characters") String title,

                @Schema(description = "Descripción de la tarea", example = "Ir al supermercado") String description,

                @Schema(description = "Estado de la tarea", example = "To Do", allowableValues = {
                                "To Do", "In Progress",
                                "Done" }) @NotBlank(message = "Status is required") @ValidTaskStatus String status,

                @Schema(description = "Etiquetas asociadas a la tarea") List<Tag> tag,

                @Schema(description = "Fecha de vencimiento", example = "2026-10-01") LocalDate dueDate) {
}