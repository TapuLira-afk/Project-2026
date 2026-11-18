package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Datos para crear un tag")
public record TagRequestDTO(

                @Schema(description = "Nombre del tag", example = "urgente") @NotBlank(message = "Name is required") String name) {
}