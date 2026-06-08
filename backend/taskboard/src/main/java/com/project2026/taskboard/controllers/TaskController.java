package com.project2026.taskboard.controllers;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project2026.taskboard.model.Task;
import com.project2026.taskboard.model.dto.request.TaskRequestDTO;
import com.project2026.taskboard.model.dto.response.TaskResponseDTO;
import com.project2026.taskboard.repositories.TaskRepository;

import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository taskRepository;

    public TaskController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @GetMapping
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks() {
        List<TaskResponseDTO> result = taskRepository.findAll()
        .stream()
        .map(this::toTaskResponseDTO)
        .toList();

        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Task> createTask(@Valid @RequestBody TaskRequestDTO createdDto) {
        Task task = new Task(createdDto.title(), createdDto.description(), createdDto.status());
        Task saved = taskRepository.save(task);
        URI location = URI.create("/api/books/" + saved.getId());

        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @Valid @RequestBody TaskRequestDTO updatedDto) {

        Task existing = taskRepository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setDescription(updatedDto.description());
        existing.setTitle(updatedDto.title());
        existing.setStatus(updatedDto.status());

        Task saved = taskRepository.save(existing);

        return ResponseEntity.ok(saved);

    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskRepository.deleteById(id);

        return ResponseEntity.noContent().build(); 
    }
    
    private TaskResponseDTO toTaskResponseDTO(Task dto) {
        return new TaskResponseDTO(
                dto.getId(),
                dto.getTitle(),
                dto.getDescription(),
                dto.getStatus());
    }

}