package com.project2026.taskboard.domain.models;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

class TaskStatusTest {

    @Test
    void fromValue_WithNullText_ShouldReturnNull() {
        assertNull(TaskStatus.fromValue(null));
    }

    @Test
    void fromValue_WithBlankText_ShouldReturnNull() {
        assertNull(TaskStatus.fromValue("   "));
    }

    @Test
    void fromValue_WithValidValue_ShouldReturnCorrectStatus() {
        assertEquals(TaskStatus.TODO, TaskStatus.fromValue("To Do"));
        assertEquals(TaskStatus.IN_PROGRESS, TaskStatus.fromValue("in progress"));
        assertEquals(TaskStatus.DONE, TaskStatus.fromValue("DONE"));
    }

    @Test
    void fromValue_WithInvalidValue_ShouldReturnNull() {
        assertNull(TaskStatus.fromValue("Invalid"));
    }
}