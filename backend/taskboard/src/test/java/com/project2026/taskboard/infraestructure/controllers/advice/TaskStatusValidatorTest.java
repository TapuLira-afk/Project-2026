package com.project2026.taskboard.infraestructure.controllers.advice;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import com.project2026.taskboard.domain.models.TaskStatus;

class TaskStatusValidatorTest {

    private final TaskStatusValidator validator = new TaskStatusValidator();

    @Test
    void isValid_WhenNull_ShouldReturnFalse() {
        assertFalse(validator.isValid(null, null));
    }

    @Test
    void isValid_WhenBlank_ShouldReturnFalse() {
        assertFalse(validator.isValid("   ", null));
    }

    @Test
    void isValid_WhenValidStatus_ShouldReturnTrue() {
        assertTrue(validator.isValid(TaskStatus.TODO.getValue(), null));
    }

    @Test
    void isValid_WhenInvalidStatus_ShouldReturnFalse() {
        assertFalse(validator.isValid("INVALID", null));
    }
}