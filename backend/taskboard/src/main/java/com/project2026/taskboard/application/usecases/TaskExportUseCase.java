package com.project2026.taskboard.application.usecases;

import com.project2026.taskboard.domain.models.TaskStatus;

public interface TaskExportUseCase {
    public byte[] exportAllTasks();

    public byte[] exportTaskById(Long id);

    public byte[] exportTasksByStatus(TaskStatus status);
}
