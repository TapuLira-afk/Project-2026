package com.project2026.taskboard.model.dto.response;

public record TaskResponseDTO(

        Long id,
        String title,
        String description,
        String status
        
    ) {}
