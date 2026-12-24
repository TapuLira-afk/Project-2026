package com.project2026.taskboard.infraestructure.controllers;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.helper.TaskTestFactory;
import com.project2026.taskboard.helper.TestConstants;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.ReorderItemDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskResponseDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.TaskRestMapper;
import com.project2026.taskboard.infraestructure.controllers.advice.GlobalExceptionHandler;

import jakarta.persistence.EntityNotFoundException;
import tools.jackson.databind.ObjectMapper;

@WebMvcTest(TaskController.class)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class TaskControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private ObjectMapper objectMapper;

        @MockitoBean
        @Qualifier("httpRepo")
        private TaskUseCase taskService;

        @MockitoBean
        private TaskRestMapper taskMapper;

        // ---------- GET ALL ----------
        @Test
        void getAllTasks_ShouldReturn200() throws Exception {
                List<Task> tasks = TaskTestFactory.getTasks();
                List<TaskResponseDTO> responseDTOs = TaskTestFactory.getTasksDto();

                when(taskService.getAllTasks()).thenReturn(tasks);
                when(taskMapper.toDTOList(anyList())).thenReturn(responseDTOs);

                String expectedJson = objectMapper.writeValueAsString(responseDTOs);

                mockMvc.perform(get(TestConstants.PATH_HTTP_TASK))
                                .andExpect(status().isOk())
                                .andExpect(content().json(expectedJson));

                verify(taskService).getAllTasks();
                verify(taskMapper).toDTOList(tasks);
        }

        @Test
        void getAllTasks_WhenServiceFails_ShouldReturn500() throws Exception {
                when(taskService.getAllTasks()).thenThrow(new RuntimeException(TestConstants.ERROR_BD));

                mockMvc.perform(get(TestConstants.PATH_HTTP_TASK))
                                .andExpect(status().isInternalServerError());
        }

        // ---------- GET BY ID ----------
        @Test
        void getTaskById_WhenExists_ShouldReturn200() throws Exception {
                Long taskId = 1L;
                Task task = new Task("Title", "Desc", TaskStatus.TODO);
                task.setId(taskId);
                task.setVersion(1);
                task.setDueDate(LocalDate.of(2024, 1, 1)); // opcional

                TaskResponseDTO responseDto = new TaskResponseDTO(
                                taskId,
                                "Title",
                                "Desc",
                                TaskStatus.TODO,
                                1,
                                task.getPosition(),
                                task.getDueDate() != null ? task.getDueDate().toString() : null,
                                List.of());

                when(taskService.getTaskById(taskId)).thenReturn(task);
                when(taskMapper.toDTO(task)).thenReturn(responseDto);

                String expectedJson = objectMapper.writeValueAsString(responseDto);

                mockMvc.perform(get(TestConstants.PATH_HTTP_TASK_BAR + taskId))
                                .andExpect(status().isOk())
                                .andExpect(content().json(expectedJson));

                verify(taskService).getTaskById(taskId);
                verify(taskMapper).toDTO(task);
        }

        @Test
        void getTaskById_WhenNotFound_ShouldReturn404() throws Exception {
                Long taskId = 99L;
                when(taskService.getTaskById(taskId)).thenReturn(null);

                mockMvc.perform(get(TestConstants.PATH_HTTP_TASK_BAR + taskId))
                                .andExpect(status().isNotFound());

                verify(taskService).getTaskById(taskId);
                verifyNoInteractions(taskMapper);
        }

        // ---------- CREATE ----------
        @Test
        void createTask_WhenValid_ShouldReturn201() throws Exception {
                Long taskId = 1L;
                LocalDate dueDate = LocalDate.of(2024, 6, 15);

                Task taskEntity = new Task("tituloTest4", "descripcion4", TaskStatus.DONE);
                taskEntity.setId(taskId);
                taskEntity.setDueDate(dueDate);

                TaskRequestDTO requestDto = new TaskRequestDTO(
                                "tituloTest4",
                                "descripcion4",
                                TestConstants.STATUS_DONE,
                                List.of(),
                                dueDate);

                TaskResponseDTO responseDto = new TaskResponseDTO(
                                taskId,
                                taskEntity.getTitle(),
                                taskEntity.getDescription(),
                                taskEntity.getStatus(),
                                taskEntity.getVersion(),
                                taskEntity.getPosition(),
                                dueDate.toString(),
                                List.of());

                when(taskMapper.toDomain(any(TaskRequestDTO.class))).thenReturn(taskEntity);
                when(taskService.createTask(any(Task.class))).thenReturn(taskEntity);
                when(taskMapper.toDTO(taskEntity)).thenReturn(responseDto);

                String requestJson = objectMapper.writeValueAsString(requestDto);
                String expectedJson = objectMapper.writeValueAsString(responseDto);

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isCreated())
                                .andExpect(header().string(TestConstants.VAR_LOCATION,
                                                TestConstants.PATH_HTTP_TASK_BAR + taskId))
                                .andExpect(content().json(expectedJson));

                verify(taskMapper).toDomain(any(TaskRequestDTO.class));
                verify(taskService).createTask(taskEntity);
                verify(taskMapper).toDTO(taskEntity);
        }

        @Test
        void createTask_WithBlankTitle_ShouldReturn400() throws Exception {
                String requestJson = """
                                {
                                    "title": "",
                                    "description": "",
                                    "status": "TODO"
                                }
                                """;

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.error").value(TestConstants.ERROR_VALIDATION))
                                .andExpect(jsonPath("$.fieldErrors.title").exists());
        }

        @Test
        void createTask_WithTooLongTitle_ShouldReturn400() throws Exception {
                String longTitle = "a".repeat(21);
                String requestJson = String.format(
                                "{\"title\":\"%s\", \"description\":\"\", \"status\":\"TODO\"}",
                                longTitle);

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.error").value(TestConstants.ERROR_VALIDATION))
                                .andExpect(jsonPath("$.fieldErrors.title").exists());
        }

        @Test
        void createTask_WithInvalidStatus_ShouldReturn400() throws Exception {
                String requestJson = """
                                {
                                    "title": "Valid title",
                                    "description": "",
                                    "status": "INVALID"
                                }
                                """;

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.error").value(TestConstants.ERROR_VALIDATION))
                                .andExpect(jsonPath("$.fieldErrors.status").exists());
        }

        // ---------- UPDATE ----------
        @Test
        void updateTask_WhenExists_ShouldReturn200() throws Exception {
                Long taskId = 1L;
                String ifMatch = "\"1\"";
                LocalDate dueDate = LocalDate.of(2024, 8, 20);

                Task taskEntity = new Task("Título actualizado", "Descripción actualizada", TaskStatus.IN_PROGRESS);
                taskEntity.setId(taskId);
                taskEntity.setVersion(1);
                taskEntity.setDueDate(dueDate);

                TaskRequestDTO requestDto = new TaskRequestDTO(
                                "Título actualizado",
                                "Descripción actualizada",
                                TestConstants.STATUS_IN_PROGRESS,
                                List.of(),
                                dueDate);

                TaskResponseDTO responseDto = new TaskResponseDTO(
                                taskId,
                                taskEntity.getTitle(),
                                taskEntity.getDescription(),
                                taskEntity.getStatus(),
                                taskEntity.getVersion(),
                                taskEntity.getPosition(),
                                dueDate.toString(),
                                List.of());

                when(taskMapper.toDomain(any(TaskRequestDTO.class))).thenReturn(taskEntity);
                when(taskService.updateTask(eq(taskId), any(Task.class), eq(ifMatch))).thenReturn(taskEntity);
                when(taskMapper.toDTO(taskEntity)).thenReturn(responseDto);

                String requestJson = objectMapper.writeValueAsString(requestDto);
                String expectedJson = objectMapper.writeValueAsString(responseDto);

                mockMvc.perform(put(TestConstants.PATH_HTTP_TASK_BAR + taskId)
                                .header("If-Match", ifMatch)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isOk())
                                .andExpect(content().json(expectedJson));

                verify(taskMapper).toDomain(any(TaskRequestDTO.class));
                verify(taskService).updateTask(eq(taskId), any(Task.class), eq(ifMatch));
                verify(taskMapper).toDTO(taskEntity);
        }

        @Test
        void updateTask_WithInvalidInput_ShouldReturn400() throws Exception {
                String requestJson = """
                                {
                                    "title": "",
                                    "description": "",
                                    "status": "TODO"
                                }
                                """;

                mockMvc.perform(put(TestConstants.PATH_HTTP_TASK_BAR + 1L)
                                .header("If-Match", "\"1\"")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.fieldErrors.title").exists());
        }

        // ---------- DELETE ----------
        @Test
        void deleteTask_WhenEtagMatches_ShouldReturn204() throws Exception {
                Long taskId = 1L;
                String ifMatch = "\"1\"";

                mockMvc.perform(delete(TestConstants.PATH_HTTP_TASK_BAR + taskId)
                                .header("If-Match", ifMatch))
                                .andExpect(status().isNoContent());

                verify(taskService).deleteTask(taskId, ifMatch);
        }

        @Test
        void deleteTask_WhenEtagMismatch_ShouldReturn412() throws Exception {
                Long taskId = 1L;
                String ifMatch = "\"2\"";

                doThrow(new ResponseStatusException(HttpStatus.PRECONDITION_FAILED, "ETag does not match"))
                                .when(taskService).deleteTask(eq(taskId), eq(ifMatch));

                mockMvc.perform(delete(TestConstants.PATH_HTTP_TASK_BAR + taskId)
                                .header("If-Match", ifMatch))
                                .andExpect(status().isPreconditionFailed())
                                .andExpect(jsonPath("$.status").value(412))
                                .andExpect(jsonPath("$.error").value("ETag does not match"));
        }

        @Test
        void deleteTask_WhenTaskNotFound_ShouldReturn404() throws Exception {
                Long taskId = 99L;
                String ifMatch = "\"1\"";

                doThrow(new EntityNotFoundException("Task not found"))
                                .when(taskService).deleteTask(eq(taskId), eq(ifMatch));

                mockMvc.perform(delete(TestConstants.PATH_HTTP_TASK_BAR + taskId)
                                .header("If-Match", ifMatch))
                                .andExpect(status().isNotFound())
                                .andExpect(jsonPath("$.status").value(404))
                                .andExpect(jsonPath("$.error").value("Resource not found"));
        }

        // ---------- RESTORE (F1: deshacer borrado) ----------
        @Test
        void restoreTask_WhenExists_ShouldReturn200WithTask() throws Exception {
                Long taskId = 1L;
                Task task = new Task("Title", "Desc", TaskStatus.TODO);
                task.setId(taskId);
                task.setVersion(2);
                TaskResponseDTO responseDTO = TaskTestFactory.getTasksDto().get(0);

                when(taskService.restoreTask(taskId)).thenReturn(task);
                when(taskMapper.toDTO(task)).thenReturn(responseDTO);

                String expectedJson = objectMapper.writeValueAsString(responseDTO);

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK_BAR + taskId + "/restore"))
                                .andExpect(status().isOk())
                                .andExpect(content().json(expectedJson));

                verify(taskService).restoreTask(taskId);
                verify(taskMapper).toDTO(task);
        }

        @Test
        void restoreTask_WhenNotFound_ShouldReturn404() throws Exception {
                Long taskId = 99L;
                doThrow(new EntityNotFoundException("Task not found"))
                                .when(taskService).restoreTask(taskId);

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK_BAR + taskId + "/restore"))
                                .andExpect(status().isNotFound())
                                .andExpect(jsonPath("$.status").value(404))
                                .andExpect(jsonPath("$.error").value("Resource not found"));

                verify(taskService).restoreTask(taskId);
                verifyNoInteractions(taskMapper);
        }

        // ---------- REORDER ----------
        @Test
        void reorderTasks_WhenValid_ShouldReturn200() throws Exception {
                String requestJson = """
                                [
                                    { "id": 1, "position": 0, "status": "In Progress" },
                                    { "id": 2, "position": 1, "status": "Done" }
                                ]
                                """;

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK_REORDER)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isOk());

                verify(taskMapper, times(2)).toDomain(any(ReorderItemDTO.class));
                verify(taskService).reorder(anyList());
        }

        @Test
        void reorderTasks_WhenValid_ShouldReturnUpdatedTasksInBody() throws Exception {
                // /reorder devuelve las tareas guardadas (con su versión actualizada)
                // para que el cliente sincronice el ETag y el siguiente PUT no reciba 412.
                String requestJson = """
                                [
                                        { "id": 1, "position": 0, "status": "In Progress" }
                                ]
                                """;

                TaskResponseDTO responseDto = new TaskResponseDTO(
                                1L,
                                "Title",
                                "Desc",
                                TaskStatus.IN_PROGRESS,
                                7,
                                0,
                                null,
                                List.of());

                when(taskMapper.toDTOList(anyList())).thenReturn(List.of(responseDto));

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK_REORDER)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isOk())
                                .andExpect(content().json(objectMapper.writeValueAsString(List.of(responseDto))));

                verify(taskService).reorder(anyList());
                verify(taskMapper).toDTOList(anyList());
        }

        @Test
        void reorderTasks_WhenInvalidStatus_ShouldReturn400() throws Exception {
                String requestJson = """
                                [
                                    { "id": 1, "position": 0, "status": "NOPE" }
                                ]
                                """;

                mockMvc.perform(post(TestConstants.PATH_HTTP_TASK_REORDER)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isBadRequest());

                verify(taskService, never()).reorder(anyList());
        }
}