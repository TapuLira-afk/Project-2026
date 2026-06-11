package com.project2026.taskboard.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.project2026.taskboard.model.Task;
import com.project2026.taskboard.model.TaskService;
import com.project2026.taskboard.model.dto.request.TaskRequestDTO;
import com.project2026.taskboard.model.dto.response.TaskResponseDTO;
import com.project2026.taskboard.repositories.TaskRepository;

@Service("httpRepo")
public class TaskServiceImpl implements TaskService{

    private final TaskRepository taskRepository;

    public TaskServiceImpl(TaskRepository taskRepository){
        this.taskRepository = taskRepository;
    }

    @Override
    public List<TaskResponseDTO> getAllTasks() {
        return taskRepository.findAll()
                .stream()
                .map(this::toTaskResponseDTO)
                .toList();
    }

    @Override
    public Task createTask(TaskRequestDTO createdDto) {
        Task task = new Task(createdDto.title(), createdDto.description(), createdDto.status());
        
        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Long id, TaskRequestDTO updatedDto) {

        Task existing = taskRepository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setDescription(updatedDto.description());
        existing.setTitle(updatedDto.title());
        existing.setStatus(updatedDto.status());

        return taskRepository.save(existing);

    }

    @Override
    public boolean deleteTask(Long id) {
        taskRepository.deleteById(id);

        return taskRepository.existsById(id); 
    }

    private TaskResponseDTO toTaskResponseDTO(Task dto) {
        return new TaskResponseDTO(
                dto.getId(),
                dto.getTitle(),
                dto.getDescription(),
                dto.getStatus());
    }

}
