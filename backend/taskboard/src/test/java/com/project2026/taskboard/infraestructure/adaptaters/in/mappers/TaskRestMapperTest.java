package com.project2026.taskboard.infraestructure.adaptaters.in.mappers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import java.time.LocalDate;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.helper.TaskTestFactory;
import com.project2026.taskboard.helper.TestConstants;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.ReorderItemDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskResponseDTO;

class TaskRestMapperTest {

    private final TaskRestMapper taskMapper = new TaskRestMapperImpl();
    private final List<Task> tasks = TaskTestFactory.getTasks();

    // ========== TESTS EXISTENTES (adaptados) ==========

    @Test
    void tasktoDTOTest() {
        TaskResponseDTO taskTest = taskMapper.toDTO(tasks.get(0));
        assertNotNull(taskTest);
        assertThat(taskTest.id()).isEqualTo(tasks.get(0).getId());
        assertThat(taskTest.title()).isEqualTo(tasks.get(0).getTitle());
        assertThat(taskTest.description()).isEqualTo(tasks.get(0).getDescription());
        assertThat(taskTest.status()).isEqualTo(tasks.get(0).getStatus());
        assertThat(taskTest.position()).isEqualTo(tasks.get(0).getPosition());
        assertThat(taskTest.dueDate())
                .isEqualTo(tasks.get(0).getDueDate() != null ? tasks.get(0).getDueDate().toString() : null);
        assertThat(taskTest.tag()).containsExactlyInAnyOrderElementsOf(tasks.get(0).getTags());
    }

    @Test
    void taskstoDTO() {
        List<TaskResponseDTO> taskTest = taskMapper.toDTOList(tasks);
        assertNotNull(taskTest);
        for (int i = 0; i < taskTest.size(); i++) {
            assertThat(taskTest.get(i).id()).isEqualTo(tasks.get(i).getId());
            assertThat(taskTest.get(i).title()).isEqualTo(tasks.get(i).getTitle());
            assertThat(taskTest.get(i).description()).isEqualTo(tasks.get(i).getDescription());
            assertThat(taskTest.get(i).status()).isEqualTo(tasks.get(i).getStatus());
            assertThat(taskTest.get(i).position()).isEqualTo(tasks.get(i).getPosition());
            assertThat(taskTest.get(i).dueDate())
                    .isEqualTo(tasks.get(i).getDueDate() != null ? tasks.get(i).getDueDate().toString() : null);
            assertThat(taskTest.get(i).tag()).containsExactlyInAnyOrderElementsOf(tasks.get(i).getTags());
        }
    }

    @Test
    void updateEntityFromDto() {
        Task existingTask = new Task();
        existingTask.setId(1L);
        existingTask.setTitle("Old Title");
        existingTask.setDescription("Old Description");
        existingTask.setStatus(TaskStatus.IN_PROGRESS);
        existingTask.setDueDate(LocalDate.of(2020, 1, 1));

        TaskRequestDTO dto = new TaskRequestDTO(
                "New Title",
                "New Description",
                TestConstants.STATUS_IN_PROGRESS,
                List.of(),
                LocalDate.of(2024, 5, 5));

        taskMapper.updateEntityFromDto(dto, existingTask);

        assertThat(existingTask.getTitle()).isEqualTo("New Title");
        assertThat(existingTask.getDescription()).isEqualTo("New Description");
        assertThat(existingTask.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(existingTask.getId()).isEqualTo(1L);
        assertThat(existingTask.getDueDate()).isEqualTo(LocalDate.of(2024, 5, 5));
    }

    @Test
    void tasktoDomain() {
        TaskRequestDTO dtoTest = new TaskRequestDTO(
                "New Title",
                "New Description",
                TaskStatus.IN_PROGRESS.getValue(),
                List.of(),
                LocalDate.of(2024, 6, 6));

        Task taskTest = taskMapper.toDomain(dtoTest);

        assertNotNull(taskTest);
        assertThat(taskTest.getTitle()).isEqualTo(dtoTest.title());
        assertThat(taskTest.getDescription()).isEqualTo(dtoTest.description());
        assertThat(taskTest.getStatus().getValue()).isEqualTo(dtoTest.status());
        assertThat(taskTest.getDueDate()).isEqualTo(dtoTest.dueDate());
    }

    // ========== TESTS PARA CASOS NULOS Y VACÍOS ==========

    @Test
    void toDTO_shouldReturnNull_whenTaskIsNull() {
        Task task = null;
        TaskResponseDTO dto = taskMapper.toDTO(task);
        assertThat(dto).isNull();
    }

    @Test
    void toDTOList_shouldReturnNull_whenListIsNull() {
        List<Task> tasksTest = null;
        List<TaskResponseDTO> dtos = taskMapper.toDTOList(tasksTest);
        assertThat(dtos).isNull();
    }

    @Test
    void toDTOList_shouldReturnEmptyList_whenListIsEmpty() {
        List<Task> tasksTest = Collections.emptyList();
        List<TaskResponseDTO> dtos = taskMapper.toDTOList(tasksTest);
        assertThat(dtos).isEmpty();
    }

    @Test
    void toDomain_shouldMapAllFields_whenDtoHasValues() {
        TaskRequestDTO dto = new TaskRequestDTO(
                "Title",
                "Desc",
                TestConstants.STATUS_IN_PROGRESS,
                List.of(),
                LocalDate.of(2024, 7, 7));
        Task task = taskMapper.toDomain(dto);
        assertThat(task.getTitle()).isEqualTo("Title");
        assertThat(task.getDescription()).isEqualTo("Desc");
        assertThat(task.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(task.getId()).isNull();
        assertThat(task.getDueDate()).isEqualTo(LocalDate.of(2024, 7, 7));
    }

    @Test
    void toDomain_shouldHandleNullFields() {
        TaskRequestDTO dto = new TaskRequestDTO(null, null, null, null, null);
        Task task = taskMapper.toDomain(dto);
        assertThat(task.getTitle()).isNull();
        assertThat(task.getDescription()).isNull();
        assertThat(task.getStatus()).isNull();
        assertThat(task.getDueDate()).isNull();
    }

    @Test
    void updateEntityFromDto_shouldSetNullFields_whenDtoHasNulls() {
        Task existingTask = new Task();
        existingTask.setId(1L);
        existingTask.setTitle("Old Title");
        existingTask.setDescription("Old Desc");
        existingTask.setStatus(TaskStatus.IN_PROGRESS);
        existingTask.setDueDate(LocalDate.of(2020, 1, 1));

        TaskRequestDTO dto = new TaskRequestDTO(null, null, null, null, null);
        taskMapper.updateEntityFromDto(dto, existingTask);

        assertThat(existingTask.getTitle()).isNull();
        assertThat(existingTask.getDescription()).isNull();
        assertThat(existingTask.getStatus()).isNull();
        assertThat(existingTask.getId()).isEqualTo(1L);
        assertThat(existingTask.getDueDate()).isNull();
    }

    // ========== NUEVOS TESTS PARA CUBRIR RAMAS FALTANTES ==========

    @Test
    void toDomain_shouldReturnNull_whenDtoIsNull() {
        Task task = taskMapper.toDomain((TaskRequestDTO) null);
        assertThat(task).isNull();
    }

    @Test
    void updateEntityFromDto_shouldDoNothing_whenDtoIsNull() {
        Task existingTask = new Task();
        existingTask.setTitle("Old");
        taskMapper.updateEntityFromDto(null, existingTask);
        assertThat(existingTask.getTitle()).isEqualTo("Old");
    }

    @Test
    void updateEntityFromDto_shouldReplaceTags_whenEntityHasTagsAndDtoHasTags() {
        Task entity = new Task();
        Tag oldTag = new Tag(1L, "old");
        entity.setTags(new HashSet<>(Set.of(oldTag)));

        Tag newTag = new Tag(2L, "new");
        TaskRequestDTO dto = new TaskRequestDTO(
                "title",
                "desc",
                TestConstants.STATUS_IN_PROGRESS,
                List.of(newTag),
                LocalDate.now());

        taskMapper.updateEntityFromDto(dto, entity);

        assertThat(entity.getTags()).hasSize(1);
        assertThat(entity.getTags()).containsExactly(newTag);
        assertThat(entity.getDueDate()).isEqualTo(dto.dueDate());
    }

    @Test
    void updateEntityFromDto_shouldSetTagsToNull_whenEntityHasTagsAndDtoTagIsNull() {
        Task entity = new Task();
        entity.setTags(new HashSet<>(Set.of(new Tag(1L, "old"))));
        TaskRequestDTO dto = new TaskRequestDTO(
                "title",
                "desc",
                TestConstants.STATUS_IN_PROGRESS,
                null,
                LocalDate.now());

        taskMapper.updateEntityFromDto(dto, entity);

        assertThat(entity.getTags()).isNull();
        assertThat(entity.getDueDate()).isEqualTo(dto.dueDate());
    }

    @Test
    void updateEntityFromDto_shouldSetTags_whenEntityHasNoTagsAndDtoHasTags() {
        Task entity = new Task();
        entity.setTags(null);

        Tag newTag = new Tag(1L, "new");
        TaskRequestDTO dto = new TaskRequestDTO(
                "title",
                "desc",
                TestConstants.STATUS_IN_PROGRESS,
                List.of(newTag),
                LocalDate.now());

        taskMapper.updateEntityFromDto(dto, entity);

        assertThat(entity.getTags()).containsExactly(newTag);
        assertThat(entity.getDueDate()).isEqualTo(dto.dueDate());
    }

    @Test
    void updateEntityFromDto_shouldKeepTagsNull_whenEntityHasNoTagsAndDtoTagIsNull() {
        Task entity = new Task();
        entity.setTags(null);
        TaskRequestDTO dto = new TaskRequestDTO(
                "title",
                "desc",
                TestConstants.STATUS_IN_PROGRESS,
                null,
                LocalDate.now());

        taskMapper.updateEntityFromDto(dto, entity);

        assertThat(entity.getTags()).isNull();
        assertThat(entity.getDueDate()).isEqualTo(dto.dueDate());
    }

    // ========== TESTS PARA MÉTODOS DEFAULT DE TaskRestMapper ==========

    @Test
    void mapTaskStatusToString_shouldReturnNull_whenStatusIsNull() {
        assertThat(taskMapper.map((TaskStatus) null)).isNull();
    }

    @Test
    void mapTaskStatusToString_shouldReturnValue_whenStatusIsNotNull() {
        String expected = TaskStatus.IN_PROGRESS.getValue();
        assertThat(taskMapper.map(TaskStatus.IN_PROGRESS)).isEqualTo(expected);
    }

    @Test
    void mapStringToTaskStatus_shouldReturnNull_whenValueIsNull() {
        assertThat(taskMapper.map((String) null)).isNull();
    }

    @Test
    void mapStringToTaskStatus_shouldReturnNull_whenValueIsBlank() {
        assertThat(taskMapper.map(" ")).isNull();
        assertThat(taskMapper.map("")).isNull();
    }

    @Test
    void mapStringToTaskStatus_shouldThrowException_whenInvalidStatus() {
        assertThatThrownBy(() -> taskMapper.map("INVALID_STATUS"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Invalid status: INVALID_STATUS");
    }

    @Test
    void mapTagsToTagList_shouldReturnEmptyList_whenTagsIsNull() {
        assertThat(taskMapper.mapTagsToTagList(null)).isEmpty();
    }

    @Test
    void mapTagsToTagList_shouldReturnList_whenTagsIsNotNull() {
        Tag tag1 = new Tag(1L, "A");
        Tag tag2 = new Tag(2L, "B");
        Set<Tag> tags = Set.of(tag1, tag2);
        List<Tag> result = taskMapper.mapTagsToTagList(tags);
        assertThat(result).hasSize(2);
        assertThat(result).containsExactlyInAnyOrder(tag1, tag2);
    }

    // ========== NUEVOS TESTS PARA MAPEO DE FECHAS (LocalDate <-> String)
    // ==========

    @Test
    void toDTO_shouldMapDueDateToString() {
        Task task = tasks.get(0); // tiene dueDate definido en factory
        TaskResponseDTO dto = taskMapper.toDTO(task);
        assertThat(dto.dueDate()).isEqualTo(task.getDueDate().toString());
    }

    @Test
    void toDomain_shouldMapDueDateFromDto() {
        LocalDate date = LocalDate.of(2024, 12, 31);
        TaskRequestDTO dto = new TaskRequestDTO(
                "t", "d", TestConstants.STATUS_TODO, List.of(), date);
        Task task = taskMapper.toDomain(dto);
        assertThat(task.getDueDate()).isEqualTo(date);
    }

    // ========== TESTS REORDENACIÓN (F2) ==========

    @Test
    void toDTO_shouldMapPosition() {
        Task task = new Task("t", "d", TaskStatus.TODO);
        task.setPosition(3);
        TaskResponseDTO dto = taskMapper.toDTO(task);
        assertThat(dto.position()).isEqualTo(3);
    }

    @Test
    void toDomain_WhenReorderItem_ShouldMapIdPositionAndStatus() {
        ReorderItemDTO dto = new ReorderItemDTO(1L, 0, TestConstants.STATUS_IN_PROGRESS);

        Task task = taskMapper.toDomain(dto);

        assertNotNull(task);
        assertThat(task.getId()).isEqualTo(1L);
        assertThat(task.getPosition()).isEqualTo(0);
        assertThat(task.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);
    }

    @Test
    void toDomain_WhenReorderItemHasNullStatus_ShouldMapNullStatus() {
        ReorderItemDTO dto = new ReorderItemDTO(2L, 1, null);

        Task task = taskMapper.toDomain(dto);

        assertThat(task.getId()).isEqualTo(2L);
        assertThat(task.getPosition()).isEqualTo(1);
        assertThat(task.getStatus()).isNull();
    }

    @Test
    void toDomain_WhenReorderItemIsNull_ShouldReturnNull() {
        assertThat(taskMapper.toDomain((ReorderItemDTO) null)).isNull();
    }
}