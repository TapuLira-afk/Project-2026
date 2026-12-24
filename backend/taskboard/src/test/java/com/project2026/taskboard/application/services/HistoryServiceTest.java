package com.project2026.taskboard.application.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.project2026.taskboard.domain.models.History;
import com.project2026.taskboard.infraestructure.repositories.HistoryRepository;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HistoryServiceTest {

    @Mock
    private HistoryRepository historyRepository;

    @InjectMocks
    private HistoryService historyService;

    private History history1;
    private History history2;

    @BeforeEach
    void setUp() {
        // Crear instancias de History (asumiendo que existe constructor por defecto o
        // usando mock)
        // Si la entidad History tiene campos, se pueden setear con setters o usar un
        // builder.
        // Aquí usaremos objetos reales para poder verificar el contenido.
        history1 = new History();
        history2 = new History();
    }

    @Test
    void getAllHistory_ShouldReturnListFromRepository() {
        // Arrange
        when(historyRepository.findAll()).thenReturn(List.of(history1, history2));

        // Act
        List<History> result = historyService.getAllHistory();

        // Assert
        assertThat(result).containsExactly(history1, history2);
        verify(historyRepository).findAll();
    }

    @Test
    void createHistory_ShouldSaveAndReturnSavedHistory() {
        // Arrange
        when(historyRepository.save(history1)).thenReturn(history1);

        // Act
        History saved = historyService.createHistory(history1);

        // Assert
        assertThat(saved).isSameAs(history1);
        verify(historyRepository).save(history1);
    }

    @Test
    void createHistory_ShouldReturnHistoryWithActionDateWhenMissing() {
        // Con open-in-view=true la respuesta del POST no puede fiarse de un
        // re-read (mismo contexto de persistencia); el servicio fija la fecha
        // antes de guardar para que la entidad devuelta la incluya y el
        // frontend no antepone una entrada con actionDate null.
        History toSave = new History(1L, "Updated");
        toSave.setId(10L);
        when(historyRepository.save(toSave)).thenReturn(toSave);

        History result = historyService.createHistory(toSave);

        assertThat(result.getActionDate()).isNotNull();
        verify(historyRepository).save(toSave);
    }

    @Test
    void deleteAllHistory_ShouldCallRepositoryDeleteAll() {
        // Act
        historyService.deleteAllHistory();

        // Assert
        verify(historyRepository).deleteAll();
    }

    @Test
    void deleteHistoryForTask_ShouldCallRepositoryDeleteByTaskId() {
        // Arrange
        long taskId = 123L;

        // Act
        historyService.deleteHistoryForTask(taskId);

        // Assert
        verify(historyRepository).deleteByTaskId(taskId);
    }

    @Test
    void deleteHistory_ShouldCallRepositoryDeleteById() {
        // Arrange
        long historyId = 456L;

        // Act
        historyService.deleteHistory(historyId);

        // Assert
        verify(historyRepository).deleteById(historyId);
    }
}