package com.project2026.taskboard.infraestructure.controllers;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.project2026.taskboard.application.usecases.TaskExportUseCase;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.controllers.advice.GlobalExceptionHandler;

import java.nio.charset.StandardCharsets;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TaskExportController.class)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class TaskExportControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        @Qualifier("taskExport")
        private TaskExportUseCase exportService;

        private byte[] csvBytes;

        @BeforeEach
        void setUp() {
                String csv = """
                                ID,Título,Descripción,Estado,Etiquetas,Fecha de vencimiento
                                1,Tarea 1,Descripción 1,TODO,urgente,2024-12-31
                                """;
                csvBytes = csv.getBytes(StandardCharsets.UTF_8);
        }

        @Test
        void exportAllTasks_ShouldReturnCsvFile() throws Exception {
                when(exportService.exportAllTasks()).thenReturn(csvBytes);

                mockMvc.perform(get("/api/tasks/export/all"))
                                .andExpect(status().isOk())
                                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION,
                                                "attachment; filename=tareas.csv"))
                                .andExpect(header().longValue(HttpHeaders.CONTENT_LENGTH, csvBytes.length))
                                .andExpect(content().contentType(MediaType.APPLICATION_OCTET_STREAM))
                                .andExpect(content().bytes(csvBytes));

                verify(exportService).exportAllTasks();
        }

        @Test
        void exportTaskById_WhenExists_ShouldReturnCsvFile() throws Exception {
                Long taskId = 1L;
                when(exportService.exportTaskById(taskId)).thenReturn(csvBytes);

                mockMvc.perform(get("/api/tasks/export/{id}", taskId))
                                .andExpect(status().isOk())
                                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION,
                                                "attachment; filename=tarea_" + taskId + ".csv"))
                                .andExpect(header().longValue(HttpHeaders.CONTENT_LENGTH, csvBytes.length))
                                .andExpect(content().contentType(MediaType.APPLICATION_OCTET_STREAM))
                                .andExpect(content().bytes(csvBytes));

                verify(exportService).exportTaskById(taskId);
        }

        @Test
        void exportTaskById_WhenNotFound_ShouldReturn500() throws Exception {
                Long taskId = 99L;
                when(exportService.exportTaskById(taskId))
                                .thenThrow(new RuntimeException("Tarea no encontrada con ID: " + taskId));

                mockMvc.perform(get("/api/tasks/export/{id}", taskId))
                                .andExpect(status().isInternalServerError())
                                .andExpect(jsonPath("$.status").value(500))
                                .andExpect(jsonPath("$.error").value("Internal server error"));

                verify(exportService).exportTaskById(taskId);
        }

        @Test
        void exportTasksByStatus_WhenValidStatus_ShouldReturnCsvFile() throws Exception {
                String status = TaskStatus.TODO.getValue(); // <-- usar getValue()
                TaskStatus taskStatus = TaskStatus.TODO;
                when(exportService.exportTasksByStatus(taskStatus)).thenReturn(csvBytes);

                mockMvc.perform(get("/api/tasks/export/status")
                                .param("status", status))
                                .andExpect(status().isOk())
                                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION,
                                                "attachment; filename=tareas_todo.csv"))
                                .andExpect(header().longValue(HttpHeaders.CONTENT_LENGTH, csvBytes.length))
                                .andExpect(content().contentType(MediaType.APPLICATION_OCTET_STREAM))
                                .andExpect(content().bytes(csvBytes));

                verify(exportService).exportTasksByStatus(taskStatus);
        }

        @Test
        void exportTasksByStatus_WhenInvalidStatus_ShouldReturn400() throws Exception {
                String invalidStatus = "INVALIDO";

                mockMvc.perform(get("/api/tasks/export/status")
                                .param("status", invalidStatus))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.error").value("Estado no válido: " + invalidStatus))
                                .andExpect(jsonPath("$.path").value("/api/tasks/export/status"));

                verifyNoInteractions(exportService);
        }

        @Test
        void exportTasksByStatus_WhenServiceThrowsException_ShouldReturn500() throws Exception {
                String status = TaskStatus.TODO.getValue(); // <-- usar getValue()
                TaskStatus taskStatus = TaskStatus.TODO;
                when(exportService.exportTasksByStatus(taskStatus))
                                .thenThrow(new RuntimeException("Error interno"));

                mockMvc.perform(get("/api/tasks/export/status")
                                .param("status", status))
                                .andExpect(status().isInternalServerError())
                                .andExpect(jsonPath("$.status").value(500))
                                .andExpect(jsonPath("$.error").value("Error al exportar: Error interno"))
                                .andExpect(jsonPath("$.path").value("/api/tasks/export/status"));

                verify(exportService).exportTasksByStatus(taskStatus);
        }
}