package com.project2026.taskboard.infraestructure.controllers;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.project2026.taskboard.application.usecases.TaskExportUseCase;
import com.project2026.taskboard.domain.models.TaskStatus;

import io.swagger.v3.oas.annotations.Operation;

@RestController
@RequestMapping("/api/tasks/export")
public class TaskExportController {

    private final TaskExportUseCase exportService;

    public TaskExportController(@Qualifier("taskExport") TaskExportUseCase exportService) {
        this.exportService = exportService;
    }

    @Operation(summary = "Exportar todas las tareas", description = "Exporta un fichero con todas las tareas", operationId = "exportAllTasks", tags = {
            "Exportador de tareas" })
    @GetMapping("/all")
    public ResponseEntity<Resource> exportAllTasks() {
        byte[] data = exportService.exportAllTasks();
        return buildCsvResponse(data, "tareas.csv");
    }

    @Operation(summary = "Exportar tarea por ID", description = "Exporta un fichero con la tarea indicada por su ID", operationId = "exportTaskById", tags = {
            "Exportador de tareas" })
    @GetMapping("/{id}")
    public ResponseEntity<Resource> exportTaskById(@PathVariable Long id) {
        byte[] data = exportService.exportTaskById(id);
        return buildCsvResponse(data, "tarea_" + id + ".csv");
    }

    @Operation(summary = "Exportar tareas por estado", description = "Exporta un fichero con las tareas que tienen el estado indicado", operationId = "exportTasksByStatus", tags = {
            "Exportador de tareas" })
    @GetMapping("/status")
    public ResponseEntity<Resource> exportTasksByStatus(@RequestParam String status) {
        TaskStatus taskStatus = TaskStatus.fromValue(status);
        if (taskStatus == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado no válido: " + status);
        }
        try {
            byte[] data = exportService.exportTasksByStatus(taskStatus);
            String filename = "tareas_" + taskStatus.name().toLowerCase() + ".csv";
            return buildCsvResponse(data, filename);
        } catch (Exception e) {
            e.printStackTrace(); // Esto muestra el error en consola
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error al exportar: " + e.getMessage(),
                    e);
        }
    }

    private ResponseEntity<Resource> buildCsvResponse(byte[] data, String filename) {
        ByteArrayResource resource = new ByteArrayResource(data);
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=" + filename)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(data.length)
                .body(resource);
    }
}