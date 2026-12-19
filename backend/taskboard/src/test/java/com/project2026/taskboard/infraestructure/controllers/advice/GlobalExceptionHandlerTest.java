package com.project2026.taskboard.infraestructure.controllers.advice;

import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.TaskRestMapper;

import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.OptimisticLockException;
import tools.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import static org.mockito.ArgumentMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
@ActiveProfiles("test")
class GlobalExceptionHandlerTest {

        // El ciclo de vida lo gestiona la extension @Testcontainers + @Container,
        // por eso se suprime el falso positivo de resource leak del compilador JDT.
        @Container
        @SuppressWarnings("resource")
        static final PostgreSQLContainer postgreSQLContainer = new PostgreSQLContainer("postgres:16.1-alpine")
                        .withDatabaseName("taskboard")
                        .withUsername("tapulira")
                        .withPassword("test");

        @DynamicPropertySource
        static void configureProperties(DynamicPropertyRegistry registry) {
                registry.add("spring.datasource.url", postgreSQLContainer::getJdbcUrl);
                registry.add("spring.datasource.username", postgreSQLContainer::getUsername);
                registry.add("spring.datasource.password", postgreSQLContainer::getPassword);
        }

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private ObjectMapper objectMapper;

        @MockitoBean
        @Qualifier("httpRepo")
        private TaskUseCase taskService;

        @MockitoBean
        private TaskRestMapper taskMapper;

        private TaskRequestDTO validDto;
        private Task validTask;

        @BeforeEach
        void setUp() {
                String statusValue = TaskStatus.TODO.getValue();
                // Se añade null como dueDate (campo opcional)
                validDto = new TaskRequestDTO("Valid Title", "Valid Description", statusValue, List.of(), null);
                validTask = new Task("Valid Title", "Valid Description", TaskStatus.TODO);
                validTask.setId(1L);
                validTask.setVersion(1);

                when(taskMapper.toDomain(any(TaskRequestDTO.class))).thenReturn(validTask);
        }

        @Test
        void handleValidation_shouldReturnBadRequestWhenDtoInvalid() throws Exception {
                TaskRequestDTO invalidDto = new TaskRequestDTO(null, "Description", null, List.of(), null);

                mockMvc.perform(post("/api/tasks")
                        .header("Origin", "https://tapulira-afk.github.io")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(invalidDto)))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.error").value("Validation failed"))
                                .andExpect(jsonPath("$.path").value("/api/tasks"))
                                .andExpect(jsonPath("$.fieldErrors.title").value("Title is required"))
                                .andExpect(jsonPath("$.fieldErrors.status").isNotEmpty())
                                .andExpect(jsonPath("$.timestamp").exists());
        }

        @Test
        void handleOptimisticLock_shouldReturn412() throws Exception {
                when(taskService.updateTask(eq(1L), any(Task.class), anyString()))
                                .thenThrow(new OptimisticLockException(
                                                "Row was updated or deleted by another transaction"));

                String jsonRequest = objectMapper.writeValueAsString(validDto);

                mockMvc.perform(put("/api/tasks/1")
                        .header("Origin", "https://tapulira-afk.github.io")
                                .header("If-Match", "\"1\"")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(jsonRequest))
                                .andExpect(status().isPreconditionFailed())
                                .andExpect(jsonPath("$.status").value(412))
                                .andExpect(jsonPath("$.error")
                                                .value("The resource was modified by another user. Please recharge and try again."))
                                .andExpect(jsonPath("$.path").value("/api/tasks/1"))
                                .andExpect(jsonPath("$.fieldErrors.error")
                                                .value("Row was updated or deleted by another transaction"))
                                .andExpect(jsonPath("$.timestamp").exists());
        }

        @Test
        void handleEntityNotFound_shouldReturn404() throws Exception {
                when(taskService.updateTask(eq(999L), any(Task.class), anyString()))
                                .thenThrow(new EntityNotFoundException("Task not found"));

                String jsonRequest = objectMapper.writeValueAsString(validDto);

                mockMvc.perform(put("/api/tasks/999")
                        .header("Origin", "https://tapulira-afk.github.io")
                                .header("If-Match", "\"1\"")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(jsonRequest))
                                .andExpect(status().isNotFound())
                                .andExpect(jsonPath("$.status").value(404))
                                .andExpect(jsonPath("$.error").value("Resource not found"))
                                .andExpect(jsonPath("$.path").value("/api/tasks/999"))
                                .andExpect(jsonPath("$.fieldErrors.error").value("Task not found"))
                                .andExpect(jsonPath("$.timestamp").exists());
        }

        @Test
        void handleResponseStatus_shouldReturnCustomStatusAndMessage() throws Exception {
                when(taskService.updateTask(eq(1L), any(Task.class), anyString()))
                                .thenThrow(new ResponseStatusException(HttpStatus.CONFLICT, "Custom conflict message"));

                String jsonRequest = objectMapper.writeValueAsString(validDto);

                mockMvc.perform(put("/api/tasks/1")
                        .header("Origin", "https://tapulira-afk.github.io")
                                .header("If-Match", "\"1\"")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(jsonRequest))
                                .andExpect(status().isConflict())
                                .andExpect(jsonPath("$.status").value(409))
                                .andExpect(jsonPath("$.error").value("Custom conflict message"))
                                .andExpect(jsonPath("$.path").value("/api/tasks/1"))
                                .andExpect(jsonPath("$.fieldErrors.error")
                                                .value("Custom conflict message"))
                                .andExpect(jsonPath("$.timestamp").exists());
        }

        @Test
        void handleGenericException_shouldReturnInternalServerErrorWhenServiceFails() throws Exception {
                when(taskService.getAllTasks()).thenThrow(new RuntimeException("Service failure"));

                mockMvc.perform(get("/api/tasks")
                        .header("Origin", "https://tapulira-afk.github.io"))
                                .andExpect(status().isInternalServerError())
                                .andExpect(jsonPath("$.status").value(500))
                                .andExpect(jsonPath("$.error").value("Internal server error"))
                                .andExpect(jsonPath("$.path").value("/api/tasks"))
                                .andExpect(jsonPath("$.fieldErrors.error").value("Service failure"))
                                .andExpect(jsonPath("$.timestamp").exists());
        }

        @Test
        void handleEntityNotFoundOnDelete_shouldReturn404() throws Exception {
                doThrow(new EntityNotFoundException("Task not found"))
                                .when(taskService).deleteTask(eq(999L), anyString());

                mockMvc.perform(delete("/api/tasks/999")
                        .header("Origin", "https://tapulira-afk.github.io")
                                .header("If-Match", "\"1\""))
                                .andExpect(status().isNotFound())
                                .andExpect(jsonPath("$.status").value(404))
                                .andExpect(jsonPath("$.error").value("Resource not found"))
                                .andExpect(jsonPath("$.fieldErrors.error").value("Task not found"));
        }

        @Test
        void handlePreconditionFailedOnDelete_shouldReturn412() throws Exception {
                doThrow(new ResponseStatusException(HttpStatus.PRECONDITION_FAILED, "ETag does not match"))
                                .when(taskService).deleteTask(eq(1L), eq("\"2\""));

                mockMvc.perform(delete("/api/tasks/1")
                        .header("Origin", "https://tapulira-afk.github.io")
                                .header("If-Match", "\"2\""))
                                .andExpect(status().isPreconditionFailed())
                                .andExpect(jsonPath("$.status").value(412))
                                .andExpect(jsonPath("$.error").value("ETag does not match"))
                                .andExpect(jsonPath("$.fieldErrors.error")
                                                .value("ETag does not match"));
        }

        @Test
        void handleResponseStatus_WhenReasonIsNull_ShouldUseDefaultReasonPhrase() throws Exception {
                when(taskService.updateTask(eq(1L), any(Task.class), anyString()))
                                .thenThrow(new ResponseStatusException(HttpStatus.CONFLICT)); // sin reason

                String jsonRequest = objectMapper.writeValueAsString(validDto);

                mockMvc.perform(put("/api/tasks/1")
                        .header("Origin", "https://tapulira-afk.github.io")
                                .header("If-Match", "\"1\"")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(jsonRequest))
                                .andExpect(status().isConflict())
                                .andExpect(jsonPath("$.status").value(409))
                                .andExpect(jsonPath("$.error").value("Conflict")) // frase por defecto
                                .andExpect(jsonPath("$.fieldErrors.error").value("Conflict"))
                                .andExpect(jsonPath("$.timestamp").exists());
        }
}
