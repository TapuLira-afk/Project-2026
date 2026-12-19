package com.project2026.taskboard.infraestructure.adaptaters.in.mappers;

import com.project2026.taskboard.domain.models.History;
import com.project2026.taskboard.domain.models.TaskSnapshot;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryRequestDto;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryResponseDTO;

import org.assertj.core.api.InstanceOfAssertFactories;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;

import java.time.Instant;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class HistoryRestMapperTest {

    private HistoryRestMapper mapper;

    @BeforeEach
    void setUp() {
        // Obtener la implementación generada por MapStruct
        mapper = Mappers.getMapper(HistoryRestMapper.class);
    }

    @Test
    void toEntity_ShouldMapAllFields() {
        // Arrange
        HistoryRequestDto dto = HistoryRequestDto.builder()
                .taskId(10L)
                .action("CREATED")
                .actionDate("2024-01-01T10:00:00Z") // ignorado en la entidad
                .values(Map.of(
                        "id", 100L,
                        "title", "Título",
                        "description", "Descripción",
                        "version", 1,
                        "status", "TODO",
                        "dueDate", "2024-12-31",
                        "tags", Set.of("urgente")))
                .build();

        // Act
        History history = mapper.toEntity(dto);

        // Assert
        assertThat(history).isNotNull();
        assertThat(history.getId()).isNull(); // ignorado
        assertThat(history.getTaskId()).isEqualTo(10L);
        assertThat(history.getAction()).isEqualTo("CREATED");
        assertThat(history.getActionDate()).isNull(); // ignorado

        TaskSnapshot snapshot = history.getValues();
        assertThat(snapshot).isNotNull();
        assertThat(snapshot.getId()).isEqualTo(100L);
        assertThat(snapshot.getTitle()).isEqualTo("Título");
        assertThat(snapshot.getDescription()).isEqualTo("Descripción");
        assertThat(snapshot.getVersion()).isEqualTo(1);
        assertThat(snapshot.getStatus()).isEqualTo("TODO");
        assertThat(snapshot.getDueDate()).isEqualTo("2024-12-31");
        assertThat(snapshot.getTags()).containsExactlyInAnyOrder("urgente");
    }

    @Test
    void toEntity_WhenValuesNull_ShouldSetNullSnapshot() {
        // Arrange
        HistoryRequestDto dto = HistoryRequestDto.builder()
                .taskId(20L)
                .action("UPDATED")
                .values(null)
                .build();

        // Act
        History history = mapper.toEntity(dto);

        // Assert
        assertThat(history.getValues()).isNull();
    }

    @Test
    void toResponseDTO_ShouldMapAllFields() {
        // Arrange
        TaskSnapshot snapshot = TaskSnapshot.builder()
                .id(200L)
                .title("Nuevo título")
                .description("Nueva descripción")
                .version(2)
                .status("IN_PROGRESS")
                .dueDate(null)
                .tags(Set.of("importante"))
                .build();

        History history = new History(30L, "CREATED");
        history.setId(5L);
        history.setActionDate(Instant.parse("2024-01-01T12:00:00Z"));
        history.setValues(snapshot);

        // Act
        HistoryResponseDTO response = mapper.toResponseDTO(history);

        // Assert
        assertThat(response).isNotNull();
        assertThat(response.id()).isEqualTo(5L);
        assertThat(response.taskId()).isEqualTo(30L);
        assertThat(response.action()).isEqualTo("CREATED");
        assertThat(response.actionDate()).isEqualTo(Instant.parse("2024-01-01T12:00:00Z"));

        Map<String, Object> values = response.values();
        assertThat(values).isNotNull();
        assertThat(values).containsEntry("id", 200L);
        assertThat(values).containsEntry("title", "Nuevo título");
        assertThat(values).containsEntry("description", "Nueva descripción");
        assertThat(values).containsEntry("version", 2);
        assertThat(values).containsEntry("status", "IN_PROGRESS");
        assertThat(values).containsEntry("dueDate", null);
        assertThat(values.get("tags")).asInstanceOf(InstanceOfAssertFactories.LIST).containsExactlyInAnyOrder("importante");
    }

    @Test
    void toResponseDTO_WhenSnapshotNull_ShouldReturnEmptyMap() {
        // Arrange
        History history = new History(40L, "DELETED");
        history.setId(6L);
        history.setActionDate(Instant.parse("2024-02-01T00:00:00Z"));
        history.setValues(null);

        // Act
        HistoryResponseDTO response = mapper.toResponseDTO(history);

        // Assert
        assertThat(response.values()).isEmpty();
    }

    @Test
    void toEntity_WhenDtoNull_ShouldReturnNull() {
        assertThat(mapper.toEntity(null)).isNull();
    }

    @Test
    void toResponseDTO_WhenHistoryNull_ShouldReturnNull() {
        assertThat(mapper.toResponseDTO(null)).isNull();
    }
}