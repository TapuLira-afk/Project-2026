package com.project2026.taskboard.model.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record TaskRequestDTO(

    @NotBlank(message = "Title is required")
    @Size(min = 1, max = 20, message = "Title must be between 1 and 20 characters")
    String title,
    
    String description,

    @NotBlank(message = "Status is required")
    @Pattern(regexp = "^(To Do|In Progress|Done)$", message = "Status must be 'To Do', 'In Progress', or 'Done'")
    String status   
) {}