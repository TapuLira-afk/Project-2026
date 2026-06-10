package com.project2026.taskboard.model;

import java.util.List;

import com.project2026.taskboard.model.dto.request.TaskRequestDTO;
import com.project2026.taskboard.model.dto.response.TaskResponseDTO;

public interface TaskService {

    public List<TaskResponseDTO> getAllTasks();

    public Task createTask(TaskRequestDTO createdDto);

    public Task updateTask(Long id, TaskRequestDTO updatedDto);

    public boolean deleteTask(Long id);

}
