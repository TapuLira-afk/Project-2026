package com.project2026.taskboard.infraestructure.adaptaters.in.dtos;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Representación de un tag")
public record TagResponseDTO(

                @Schema(description = "ID del tag", example = "1") Long id,

                @Schema(description = "Nombre del tag", example = "urgente") String name) {
}