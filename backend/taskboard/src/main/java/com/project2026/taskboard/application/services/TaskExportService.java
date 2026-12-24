package com.project2026.taskboard.application.services;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.project2026.taskboard.application.usecases.TaskExportUseCase;
import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.repositories.TaskRepository;

@Service("taskExport")
public class TaskExportService implements TaskExportUseCase {

    private final TaskRepository taskRepository;

    public TaskExportService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public byte[] exportAllTasks() {
        List<Task> tasks = taskRepository.findAllByDeletedFalse();
        return generateCsv(tasks);
    }

    public byte[] exportTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .filter(candidate -> !candidate.isDeleted())
                .orElseThrow(() -> new RuntimeException("Tarea no encontrada con ID: " + id));
        return generateCsv(List.of(task));
    }

    public byte[] exportTasksByStatus(TaskStatus status) {
        List<Task> tasks = taskRepository.findByStatusNative(status.name());
        return generateCsv(tasks);
    }

    private byte[] generateCsv(List<Task> tasks) {
        StringBuilder csv = new StringBuilder();

        csv.append("ID,Título,Descripción,Estado,Etiquetas,Fecha de vencimiento\n");

        for (Task task : tasks) {
            String tags = task.getTags().stream()
                    .map(Tag::getName)
                    .collect(Collectors.joining("; "));

            String dueDate = (task.getDueDate() != null) ? task.getDueDate().toString() : "";

            csv.append(task.getId()).append(",")
                    .append(escapeCsv(task.getTitle())).append(",")
                    .append(escapeCsv(task.getDescription())).append(",")
                    .append(task.getStatus().name()).append(",")
                    .append(escapeCsv(tags)).append(",")
                    .append(dueDate)
                    .append("\n");
        }

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            value = value.replace("\"", "\"\"");
            return "\"" + value + "\"";
        }
        return value;
    }
}