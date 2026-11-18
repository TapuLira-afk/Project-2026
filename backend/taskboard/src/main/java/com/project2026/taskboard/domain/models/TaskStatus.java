package com.project2026.taskboard.domain.models;

import com.fasterxml.jackson.annotation.JsonValue;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Estado de una tarea")
public enum TaskStatus {

    @Schema(description = "Pendiente")
    TODO("To Do"),

    @Schema(description = "En progreso")
    IN_PROGRESS("In Progress"),

    @Schema(description = "Completada")
    DONE("Done");

    private final String value;

    TaskStatus(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    public static TaskStatus fromValue(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        for (TaskStatus status : values()) {
            if (status.value.equalsIgnoreCase(text)) {
                return status;
            }
        }

        return null;
    }
}