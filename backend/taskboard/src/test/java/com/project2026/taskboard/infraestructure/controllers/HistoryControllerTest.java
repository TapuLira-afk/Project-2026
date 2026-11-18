package com.project2026.taskboard.infraestructure.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.project2026.taskboard.application.usecases.HistoryUseCase;
import com.project2026.taskboard.domain.models.History;
import com.project2026.taskboard.domain.models.TaskSnapshot;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryRequestDto;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryResponseDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.HistoryRestMapper;
import com.project2026.taskboard.infraestructure.controllers.advice.GlobalExceptionHandler;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(HistoryController.class)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class HistoryControllerTest {

        @Autowired
        private MockMvc mockMvc;

        private final ObjectMapper objectMapper = new ObjectMapper()
                        .registerModule(new JavaTimeModule())
                        .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        @MockitoBean
        @Qualifier("historyService")
        private HistoryUseCase historyUseCase;

        @MockitoBean
        private HistoryRestMapper historyRestMapper;

        private History history1;
        private History history2;
        private HistoryResponseDTO responseDTO1;
        private HistoryResponseDTO responseDTO2;
        private HistoryRequestDto requestDto;
        private TaskSnapshot snapshot1;
        private TaskSnapshot snapshot2;

        @BeforeEach
        void setUp() {
                snapshot1 = TaskSnapshot.builder()
                                .id(100L)
                                .title("Old Title")
                                .description("Old Desc")
                                .version(1)
                                .status(TaskStatus.TODO.name())
                                .dueDate("2024-01-01")
                                .tags(Set.of("urgente"))
                                .build();

                snapshot2 = TaskSnapshot.builder()
                                .id(200L)
                                .title("New Title")
                                .description("New Desc")
                                .version(2)
                                .status(TaskStatus.IN_PROGRESS.name())
                                .dueDate(null) // ← dueDate null
                                .tags(Set.of("importante"))
                                .build();

                history1 = new History(10L, "CREATED");
                history1.setId(1L);
                history1.setActionDate(Instant.parse("2024-01-01T10:00:00Z"));
                history1.setValues(snapshot1);

                history2 = new History(20L, "UPDATED");
                history2.setId(2L);
                history2.setActionDate(Instant.parse("2024-01-02T11:30:00Z"));
                history2.setValues(snapshot2);

                responseDTO1 = new HistoryResponseDTO(
                                history1.getId(),
                                history1.getTaskId(),
                                history1.getAction(),
                                history1.getActionDate(),
                                toMap(snapshot1));

                responseDTO2 = new HistoryResponseDTO(
                                history2.getId(),
                                history2.getTaskId(),
                                history2.getAction(),
                                history2.getActionDate(),
                                toMap(snapshot2));

                requestDto = HistoryRequestDto.builder()
                                .taskId(10L)
                                .action("CREATED")
                                .actionDate("2024-01-01T10:00:00Z")
                                .values(toMap(snapshot1)) // Usamos helper también para consistencia
                                .build();
        }

        // Método helper para convertir TaskSnapshot a Map<String,Object> sin NPE
        private Map<String, Object> toMap(TaskSnapshot snapshot) {
                Map<String, Object> map = new HashMap<>();
                map.put("id", snapshot.getId());
                map.put("title", snapshot.getTitle());
                map.put("description", snapshot.getDescription());
                map.put("version", snapshot.getVersion());
                map.put("status", snapshot.getStatus());
                map.put("dueDate", snapshot.getDueDate()); // puede ser null, HashMap lo acepta
                map.put("tags", snapshot.getTags());
                return map;
        }

        // --- Los tests no cambian, solo se usa toMap en lugar de Map.of ---

        @Test
        void getAllHistory_ShouldReturn200WithList() throws Exception {
                when(historyUseCase.getAllHistory()).thenReturn(List.of(history1, history2));
                when(historyRestMapper.toResponseDTO(history1)).thenReturn(responseDTO1);
                when(historyRestMapper.toResponseDTO(history2)).thenReturn(responseDTO2);

                String expectedJson = objectMapper.writeValueAsString(List.of(responseDTO1, responseDTO2));

                mockMvc.perform(get("/api/history"))
                                .andExpect(status().isOk())
                                .andExpect(content().json(expectedJson));

                verify(historyUseCase).getAllHistory();
                verify(historyRestMapper).toResponseDTO(history1);
                verify(historyRestMapper).toResponseDTO(history2);
        }

        @Test
        void getAllHistory_WhenEmpty_ShouldReturn200WithEmptyList() throws Exception {
                when(historyUseCase.getAllHistory()).thenReturn(List.of());

                mockMvc.perform(get("/api/history"))
                                .andExpect(status().isOk())
                                .andExpect(content().json("[]"));

                verify(historyUseCase).getAllHistory();
                verifyNoInteractions(historyRestMapper);
        }

        @Test
        void createHistory_WhenValid_ShouldReturn201() throws Exception {
                History savedHistory = new History(10L, "CREATED");
                savedHistory.setId(1L);
                savedHistory.setActionDate(Instant.parse("2024-01-01T10:00:00Z"));
                savedHistory.setValues(snapshot1);

                HistoryResponseDTO savedResponse = new HistoryResponseDTO(
                                savedHistory.getId(),
                                savedHistory.getTaskId(),
                                savedHistory.getAction(),
                                savedHistory.getActionDate(),
                                toMap(snapshot1));

                when(historyRestMapper.toEntity(any(HistoryRequestDto.class))).thenReturn(savedHistory);
                when(historyUseCase.createHistory(any(History.class))).thenReturn(savedHistory);
                when(historyRestMapper.toResponseDTO(savedHistory)).thenReturn(savedResponse);

                String requestJson = objectMapper.writeValueAsString(requestDto);
                String expectedJson = objectMapper.writeValueAsString(savedResponse);

                mockMvc.perform(post("/api/history")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isCreated())
                                .andExpect(content().json(expectedJson));

                verify(historyRestMapper).toEntity(any(HistoryRequestDto.class));
                verify(historyUseCase).createHistory(savedHistory);
                verify(historyRestMapper).toResponseDTO(savedHistory);
        }

        @Test
        void createHistory_WithInvalidDto_ShouldReturn400() throws Exception {
                HistoryRequestDto invalidDto = HistoryRequestDto.builder()
                                .taskId(null)
                                .action("")
                                .build();

                String requestJson = objectMapper.writeValueAsString(invalidDto);

                mockMvc.perform(post("/api/history")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestJson))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.error").value("Validation failed"))
                                .andExpect(jsonPath("$.fieldErrors.taskId").exists())
                                .andExpect(jsonPath("$.fieldErrors.action").exists());
        }

        @Test
        void deleteAllHistory_ShouldReturn204() throws Exception {
                mockMvc.perform(delete("/api/history"))
                                .andExpect(status().isNoContent());

                verify(historyUseCase).deleteAllHistory();
        }

        @Test
        void deleteHistoryForTask_ShouldReturn204() throws Exception {
                Long taskId = 10L;

                mockMvc.perform(delete("/api/history/task/{taskId}", taskId))
                                .andExpect(status().isNoContent());

                verify(historyUseCase).deleteHistoryForTask(taskId);
        }

        @Test
        void deleteHistory_ShouldReturn204() throws Exception {
                Long historyId = 1L;

                mockMvc.perform(delete("/api/history/{id}", historyId))
                                .andExpect(status().isNoContent());

                verify(historyUseCase).deleteHistory(historyId);
        }
}