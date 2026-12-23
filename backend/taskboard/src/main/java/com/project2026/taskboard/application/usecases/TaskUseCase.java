package com.project2026.taskboard.application.usecases;

import java.util.List;

import com.project2026.taskboard.domain.models.Task;

public interface TaskUseCase {

    public List<Task> getAllTasks();

    Task getTaskById(Long id);

    public Task createTask(Task createdDto);

    public Task updateTask(Long id, Task updated, String ifMatchEtag);

    public void deleteTask(Long id, String ifMatchEtag);

    public void reorder(List<Task> tasks);

}
