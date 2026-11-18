package com.project2026.taskboard.infraestructure.controllers;

import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.HistoryRestMapper;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.project2026.taskboard.application.usecases.HistoryUseCase;
import com.project2026.taskboard.domain.models.History;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryRequestDto;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryResponseDTO;

import java.util.List;

@RestController
@RequestMapping("/api/history")
public class HistoryController {

    private final HistoryUseCase historyUseCase;
    private final HistoryRestMapper historyRestMapper;

    public HistoryController(@Qualifier("historyService") HistoryUseCase historyUseCase,
            HistoryRestMapper historyRestMapper) {
        this.historyUseCase = historyUseCase;
        this.historyRestMapper = historyRestMapper;
    }

    @Operation(summary = "Obtener todo el historial", description = "Devuelve todo el historial del taskboard", operationId = "getAllHistory", tags = {
            "Historial" })
    @GetMapping
    public ResponseEntity<List<HistoryResponseDTO>> getAllHistory() {
        List<History> histories = historyUseCase.getAllHistory();
        List<HistoryResponseDTO> dtos = histories.stream()
                .map(historyRestMapper::toResponseDTO)
                .toList();
        return ResponseEntity.ok(dtos);
    }

    @Operation(summary = "Crear una entrada de historial", description = "Crea una nueva entrada en el historial del taskboard", operationId = "createHistory", tags = {
            "Historial" })
    @PostMapping
    public ResponseEntity<HistoryResponseDTO> createHistory(@Valid @RequestBody HistoryRequestDto dto) {
        History historyToSave = historyRestMapper.toEntity(dto);
        History saved = historyUseCase.createHistory(historyToSave);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(historyRestMapper.toResponseDTO(saved));
    }

    @Operation(summary = "Eliminar todo el historial", description = "Elimina todas las entradas del historial del taskboard", operationId = "deleteAllHistory", tags = {
            "Historial" })
    @DeleteMapping
    public ResponseEntity<Void> deleteAllHistory() {
        historyUseCase.deleteAllHistory();
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Eliminar historial por tarea", description = "Elimina todas las entradas del historial asociadas a una tarea específica", operationId = "deleteHistoryForTask", tags = {
            "Historial" })
    @DeleteMapping("/task/{taskId}")
    public ResponseEntity<Void> deleteHistoryForTask(@PathVariable Long taskId) {
        historyUseCase.deleteHistoryForTask(taskId);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Eliminar una entrada de historial", description = "Elimina una entrada específica del historial por su identificador", operationId = "deleteHistory", tags = {
            "Historial" })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHistory(@PathVariable Long id) {
        historyUseCase.deleteHistory(id);
        return ResponseEntity.noContent().build();
    }
}