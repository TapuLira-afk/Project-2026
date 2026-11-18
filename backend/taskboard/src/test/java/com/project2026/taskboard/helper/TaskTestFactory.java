package com.project2026.taskboard.helper;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.HashSet;
import java.util.concurrent.atomic.AtomicLong;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskResponseDTO;

public class TaskTestFactory {

    // Constantes
    public static final String TITLE_1 = "tituloTest1";
    public static final String DESCRIPTION_1 = "descripcion1";
    public static final TaskStatus STATUS_1 = TaskStatus.DONE;
    public static final LocalDate DUE_DATE_1 = LocalDate.of(2024, 1, 1);

    public static final String TITLE_2 = "tituloTest2";
    public static final String DESCRIPTION_2 = "descripcion2";
    public static final TaskStatus STATUS_2 = TaskStatus.TODO;
    public static final LocalDate DUE_DATE_2 = LocalDate.of(2024, 2, 2);

    public static final String TITLE_3 = "tituloTest3";
    public static final String DESCRIPTION_3 = "descripcion3";
    public static final TaskStatus STATUS_3 = TaskStatus.IN_PROGRESS;
    public static final LocalDate DUE_DATE_3 = LocalDate.of(2024, 3, 3);

    // Etiquetas de ejemplo
    public static final Tag TAG_1 = new Tag(1L, "urgente");
    public static final Tag TAG_2 = new Tag(2L, "importante");
    public static final Tag TAG_3 = new Tag(3L, "backlog");

    // Generador de IDs (opcional, no se usa directamente en createTask)
    private static final AtomicLong idGenerator = new AtomicLong(1L);

    // ========== TAREAS CON ID ==========

    public static List<Task> getTasks() {
        return List.of(
                createTask(1L, TITLE_1, DESCRIPTION_1, STATUS_1, Set.of(TAG_1), DUE_DATE_1),
                createTask(2L, TITLE_2, DESCRIPTION_2, STATUS_2, Set.of(TAG_2), DUE_DATE_2),
                createTask(3L, TITLE_3, DESCRIPTION_3, STATUS_3, Set.of(TAG_3), DUE_DATE_3));
    }

    public static List<Task> getTasksWithoutTags() {
        return List.of(
                createTask(1L, TITLE_1, DESCRIPTION_1, STATUS_1, Collections.emptySet(), DUE_DATE_1),
                createTask(2L, TITLE_2, DESCRIPTION_2, STATUS_2, Collections.emptySet(), DUE_DATE_2),
                createTask(3L, TITLE_3, DESCRIPTION_3, STATUS_3, Collections.emptySet(), DUE_DATE_3));
    }

    // ========== TAREAS SIN ID (para creación) ==========

    public static List<Task> getTasksNotID() {
        return List.of(
                createTask(null, TITLE_1, DESCRIPTION_1, STATUS_1, Set.of(TAG_1), DUE_DATE_1),
                createTask(null, TITLE_2, DESCRIPTION_2, STATUS_2, Set.of(TAG_2), DUE_DATE_2),
                createTask(null, TITLE_3, DESCRIPTION_3, STATUS_3, Set.of(TAG_3), DUE_DATE_3));
    }

    // ========== DTOs DE RESPUESTA ==========

    public static List<TaskResponseDTO> getTasksDto() {
        List<Task> tasks = getTasks();
        return tasks.stream()
                .map(task -> new TaskResponseDTO(
                        task.getId(),
                        task.getTitle(),
                        task.getDescription(),
                        task.getStatus(),
                        task.getVersion(),
                        task.getDueDate() != null ? task.getDueDate().toString() : null,
                        new ArrayList<>(task.getTags())))
                .toList();
    }

    public static List<TaskResponseDTO> getTasksDtoNotID() {
        List<Task> tasks = getTasksNotID();
        return tasks.stream()
                .map(task -> new TaskResponseDTO(
                        null,
                        task.getTitle(),
                        task.getDescription(),
                        task.getStatus(),
                        null,
                        task.getDueDate() != null ? task.getDueDate().toString() : null,
                        new ArrayList<>(task.getTags())))
                .toList();
    }

    // ========== DTOs DE SOLICITUD ==========

    public static TaskRequestDTO getTaskRequestDTOBuild(String title, String description, TaskStatus status) {
        return getTaskRequestDTOBuild(title, description, status, List.of(), null);
    }

    public static TaskRequestDTO getTaskRequestDTOBuild(String title, String description, TaskStatus status,
            List<Tag> tags) {
        return getTaskRequestDTOBuild(title, description, status, tags, null);
    }

    public static TaskRequestDTO getTaskRequestDTOBuild(String title, String description, TaskStatus status,
            List<Tag> tags, LocalDate dueDate) {
        return new TaskRequestDTO(
                title,
                description,
                status != null ? status.getValue() : null,
                tags != null ? tags : List.of(),
                dueDate);
    }

    // ========== MÉTODOS AUXILIARES ==========

    private static Task createTask(Long id, String title, String description, TaskStatus status, Set<Tag> tags,
            LocalDate dueDate) {
        Task task = new Task(title, description, status);
        task.setId(id);
        task.setTags(tags != null ? tags : new HashSet<>());
        task.setDueDate(dueDate);
        if (id != null) {
            task.setVersion(0); // simula la versión asignada por Hibernate
        }
        return task;
    }

    // ========== OBTENER UNA TAREA CONCRETA ==========

    public static Task getTaskById(Long id) {
        return getTasks().stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Task not found: " + id));
    }

    public static TaskResponseDTO getTaskDtoById(Long id) {
        return getTasksDto().stream()
                .filter(dto -> dto.id().equals(id))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Task not found: " + id));
    }
}