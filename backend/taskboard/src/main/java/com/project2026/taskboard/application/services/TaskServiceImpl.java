package com.project2026.taskboard.application.services;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.infraestructure.repositories.TaskRepository;

import jakarta.persistence.EntityNotFoundException;

@Service("httpRepo")
public class TaskServiceImpl implements TaskUseCase {

    private final TaskRepository taskRepository;
    private final TagService tagService;

    public TaskServiceImpl(TaskRepository taskRepository, TagService tagService) {
        this.taskRepository = taskRepository;
        this.tagService = tagService;
    }

    private Set<Tag> resolveTags(Set<Tag> tagEntities) {
        if (tagEntities == null || tagEntities.isEmpty()) {
            return Collections.emptySet();
        }
        return tagEntities.stream()
                .map(tag -> tagService.getOrCreateTag(tag.getName()))
                .collect(Collectors.toSet());
    }

    private String normalizeEtag(String etag) {
        if (etag != null && etag.startsWith("W/")) {
            return etag.substring(2);
        }
        return etag;
    }

    @Override
    public Task getTaskById(Long id) {
        Task task = taskRepository.findById(id).orElse(null);
        if (task != null && task.isDeleted()) {
            return null;
        }
        return task;
    }

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAllByDeletedFalse(Sort.by("position"));
    }

    @Override
    public Task restoreTask(Long id) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Task not found"));

        if (existing.isDeleted()) {
            existing.setDeleted(false);
            return taskRepository.save(existing);
        }
        return existing;
    }

    @Override
    public Task createTask(Task created) {
        Set<Tag> resolvedTags = resolveTags(created.getTags());
        created.setTags(resolvedTags);
        return taskRepository.save(created);
    }

    @Override
    public Task updateTask(Long id, Task updated, String ifMatchEtag) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Task not found"));

        String currentEtag = "\"" + existing.getVersion() + "\"";
        String normalizedIfMatch = normalizeEtag(ifMatchEtag);
        if (!currentEtag.equals(normalizedIfMatch) && !"*".equals(ifMatchEtag)) {
            throw new ResponseStatusException(HttpStatus.PRECONDITION_FAILED,
                    "ETag does not match. Current version: " + existing.getVersion());
        }

        // Actualizar campos
        existing.setTitle(updated.getTitle());
        existing.setDescription(updated.getDescription());
        existing.setStatus(updated.getStatus());

        if (updated.getTags() != null) {
            Set<Tag> resolvedTags = resolveTags(updated.getTags());
            existing.setTags(resolvedTags);
        }

        return taskRepository.save(existing); // JPA incrementa @Version automáticamente
    }

    @Override
    public void deleteTask(Long id, String ifMatchEtag) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Task not found"));

        String currentEtag = "\"" + existing.getVersion() + "\"";

        if (!currentEtag.equals(ifMatchEtag) && !"*".equals(ifMatchEtag)) {
            throw new ResponseStatusException(HttpStatus.PRECONDITION_FAILED,
                    "ETag does not match. Current version: " + existing.getVersion());
        }

        // Borrado suave: la tarea se conserva (id, versión e historial) para
        // poder restaurarla desde el toast «Deshacer».
        existing.setDeleted(true);
        taskRepository.save(existing);
    }

    @Override
    @Transactional
    public List<Task> reorder(List<Task> tasks) {
        List<Task> saved = new java.util.ArrayList<>();
        for (Task item : tasks) {
            taskRepository.findById(item.getId()).ifPresent(existing -> {
                existing.setPosition(item.getPosition());
                if (item.getStatus() != null) {
                    existing.setStatus(item.getStatus());
                }
                saved.add(taskRepository.save(existing));
            });
        }
        return saved;
    }

}
