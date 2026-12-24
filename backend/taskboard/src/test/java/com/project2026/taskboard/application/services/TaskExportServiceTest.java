package com.project2026.taskboard.application.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.repositories.TaskRepository;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.HashSet;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskExportServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskExportService taskExportService;

    private Task task1;
    private Task task2;

    @BeforeEach
    void setUp() {
        // Crear etiquetas
        Tag tag1 = new Tag(1L, "urgente");
        Tag tag2 = new Tag(2L, "importante");

        // Tarea 1
        task1 = new Task("Tarea 1", "Descripción 1", TaskStatus.TODO);
        task1.setId(1L);
        task1.setTags(new HashSet<>(Set.of(tag1)));
        task1.setDueDate(LocalDate.of(2024, 12, 31));

        // Tarea 2
        task2 = new Task("Tarea 2", "Descripción, con coma", TaskStatus.IN_PROGRESS);
        task2.setId(2L);
        task2.setTags(new HashSet<>(Set.of(tag2)));
        task2.setDueDate(null);
    }

    @Test
    void exportAllTasks_ShouldReturnCsvWithAllTasks() {
        // Arrange
        when(taskRepository.findAllByDeletedFalse()).thenReturn(List.of(task1, task2));

        // Act
        byte[] result = taskExportService.exportAllTasks();

        // Assert
        String csv = new String(result, StandardCharsets.UTF_8);
        assertThat(csv).contains("ID,Título,Descripción,Estado,Etiquetas,Fecha de vencimiento");
        assertThat(csv).contains("1,Tarea 1,Descripción 1,TODO,urgente,2024-12-31");
        // La descripción con coma debe escaparse
        assertThat(csv).contains("2,Tarea 2,\"Descripción, con coma\",IN_PROGRESS,importante,");

        verify(taskRepository).findAllByDeletedFalse();
    }

    @Test
    void exportTaskById_WhenExists_ShouldReturnCsvWithSingleTask() {
        // Arrange
        when(taskRepository.findById(1L)).thenReturn(java.util.Optional.of(task1));

        // Act
        byte[] result = taskExportService.exportTaskById(1L);

        // Assert
        String csv = new String(result, StandardCharsets.UTF_8);
        assertThat(csv).contains("1,Tarea 1,Descripción 1,TODO,urgente,2024-12-31");
        verify(taskRepository).findById(1L);
    }

    @Test
    void exportTaskById_WhenNotFound_ShouldThrowRuntimeException() {
        // Arrange
        when(taskRepository.findById(99L)).thenReturn(java.util.Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> taskExportService.exportTaskById(99L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Tarea no encontrada con ID: 99");

        verify(taskRepository).findById(99L);
    }

    @Test
    void exportTaskById_WhenDeleted_ShouldThrowRuntimeException() {
        // Arrange
        Task deleted = new Task("Borrada", "Descripción", TaskStatus.TODO);
        deleted.setId(7L);
        deleted.setDeleted(true);
        when(taskRepository.findById(7L)).thenReturn(java.util.Optional.of(deleted));

        // Act & Assert
        assertThatThrownBy(() -> taskExportService.exportTaskById(7L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Tarea no encontrada con ID: 7");
    }

    @Test
    void exportTasksByStatus_ShouldReturnCsvWithFilteredTasks() {
        // Arrange
        when(taskRepository.findByStatusNative(TaskStatus.TODO.name()))
                .thenReturn(List.of(task1));

        // Act
        byte[] result = taskExportService.exportTasksByStatus(TaskStatus.TODO);

        // Assert
        String csv = new String(result, StandardCharsets.UTF_8);
        assertThat(csv).contains("1,Tarea 1,Descripción 1,TODO,urgente,2024-12-31");
        verify(taskRepository).findByStatusNative(TaskStatus.TODO.name());
    }

    @Test
    void generateCsv_ShouldEscapeSpecialCharacters() {
        // Arrange
        Task taskConEspeciales = new Task("Título, con coma", "Descripción \"comillas\"\ny salto", TaskStatus.DONE);
        taskConEspeciales.setId(3L);
        taskConEspeciales.setTags(new HashSet<>());
        taskConEspeciales.setDueDate(LocalDate.of(2024, 1, 15));

        when(taskRepository.findAllByDeletedFalse()).thenReturn(List.of(taskConEspeciales));

        // Act
        byte[] result = taskExportService.exportAllTasks();

        // Assert
        String csv = new String(result, StandardCharsets.UTF_8);
        assertThat(csv).contains("\"Título, con coma\",\"Descripción \"\"comillas\"\"\ny salto\",DONE,,2024-01-15");
    }

    @Test
    void generateCsv_ShouldHandleNullTitleAndDescription() {
        // Arrange
        Task taskConNulos = new Task(null, null, TaskStatus.TODO);
        taskConNulos.setId(4L);
        taskConNulos.setTags(new HashSet<>());
        taskConNulos.setDueDate(LocalDate.of(2024, 2, 28));

        when(taskRepository.findAllByDeletedFalse()).thenReturn(List.of(taskConNulos));

        // Act
        byte[] result = taskExportService.exportAllTasks();

        // Assert
        String csv = new String(result, StandardCharsets.UTF_8);
        // Ambos campos nulos se convierten en ""
        assertThat(csv).contains("4,,,TODO,,2024-02-28");
    }

    @Test
    void generateCsv_ShouldNotEscapeSimpleValues() {
        // Arrange
        Task tareaSimple = new Task("Simple", "Sin caracteres especiales", TaskStatus.DONE);
        tareaSimple.setId(5L);
        tareaSimple.setTags(new HashSet<>());
        tareaSimple.setDueDate(LocalDate.of(2024, 3, 1));

        when(taskRepository.findAllByDeletedFalse()).thenReturn(List.of(tareaSimple));

        // Act
        byte[] result = taskExportService.exportAllTasks();

        // Assert
        String csv = new String(result, StandardCharsets.UTF_8);
        // No se agregan comillas alrededor de los campos
        assertThat(csv).contains("5,Simple,Sin caracteres especiales,DONE,,2024-03-01");
    }
}