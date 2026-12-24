package com.project2026.taskboard.infraestructure.controllers;

import java.net.URI;
import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.ReorderItemDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskResponseDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.TaskRestMapper;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskUseCase taskService;
    private final TaskRestMapper mapper;

    public TaskController(@Qualifier("httpRepo") TaskUseCase taskService, TaskRestMapper mapper) {
        this.taskService = taskService;
        this.mapper = mapper;
    }

    @Operation(summary = "Obtener todas las tareas", description = "Devuelve todas las tareas", operationId = "getAllTasks", tags = {
            "Tareas" })
    @GetMapping
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks() {
        List<TaskResponseDTO> tasks = mapper.toDTOList(taskService.getAllTasks());

        return ResponseEntity.ok(tasks);
    }

    @Operation(summary = "Obtener una tarea por ID", description = "Devuelve una tarea según su identificador", operationId = "getTaskById", tags = {
            "Tareas" })
    @GetMapping("/{id}")
    public ResponseEntity<TaskResponseDTO> getTaskById(@PathVariable Long id) {
        Task task = taskService.getTaskById(id);
        if (task == null) {
            return ResponseEntity.notFound().build();
        }
        // El filtro añadirá ETag débil automáticamente
        return ResponseEntity.ok(mapper.toDTO(task));
    }

    @Operation(summary = "Crear una tarea", description = "Crea una nueva tarea", operationId = "createTask", tags = {
            "Tareas" })
    @PostMapping
    public ResponseEntity<TaskResponseDTO> createTask(@Valid @RequestBody TaskRequestDTO request) {
        Task task = mapper.toDomain(request);
        Task savedTask = taskService.createTask(task);
        TaskResponseDTO response = mapper.toDTO(savedTask); // ← convertir a DTO
        return ResponseEntity.created(URI.create("/api/tasks/" + savedTask.getId())).body(response);
    }

    @Operation(summary = "Actualizar una tarea", description = "Actualiza una tarea existente por su identificador", operationId = "updateTask", tags = {
            "Tareas" })
    @PutMapping("/{id}")
    public ResponseEntity<TaskResponseDTO> updateTask(@PathVariable Long id,
            @Valid @RequestBody TaskRequestDTO request,
            @RequestHeader(value = "If-Match", required = false) String ifMatch) {

        // 1. Convertir DTO a dominio
        Task task = mapper.toDomain(request);

        // 2. Llamar al servicio (pasa el dominio y el ETag)
        Task updatedTask = taskService.updateTask(id, task, ifMatch);

        // 3. Convertir respuesta a DTO
        TaskResponseDTO response = mapper.toDTO(updatedTask);

        // 4. Devolver con nuevo ETag fuerte
        String newEtag = "\"" + updatedTask.getVersion() + "\"";
        return ResponseEntity.ok()
                .eTag(newEtag)
                .body(response);
    }

    @Operation(summary = "Eliminar una tarea", description = "Elimina una tarea por su identificador (borrado suave: la tarea queda oculta y puede restaurarse)", operationId = "deleteTask", tags = {
            "Tareas" })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long id,
            @RequestHeader(value = "If-Match", required = false) String ifMatch) {

        taskService.deleteTask(id, ifMatch);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Restaurar una tarea borrada", description = "Restaura una tarea eliminada previamente (borrado suave) y la devuelve con su versión actualizada", operationId = "restoreTask", tags = {
            "Tareas" })
    @PostMapping("/{id}/restore")
    public ResponseEntity<TaskResponseDTO> restoreTask(@PathVariable Long id) {
        Task restored = taskService.restoreTask(id);
        return ResponseEntity.ok(mapper.toDTO(restored));
    }

    @Operation(summary = "Reordenar tareas", description = "Actualiza la posición y el estado de varias tareas en una sola petición; devuelve las tareas guardadas con su versión actualizada", operationId = "reorderTasks", tags = {
            "Tareas" })
    @PostMapping("/reorder")
    public ResponseEntity<List<TaskResponseDTO>> reorderTasks(@RequestBody List<ReorderItemDTO> items) {
        for (ReorderItemDTO item : items) {
            if (item.status() != null && TaskStatus.fromValue(item.status()) == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado inválido: " + item.status());
            }
        }
        List<Task> tasks = items.stream()
                .map(mapper::toDomain)
                .toList();
        List<Task> saved = taskService.reorder(tasks);
        return ResponseEntity.ok(mapper.toDTOList(saved));
    }

}