package com.project2026.taskboard.infraestructure.adaptaters.in.mappers;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.ReorderItemDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskResponseDTO;

@Mapper(componentModel = "spring")
public interface TaskRestMapper {
    @Mapping(source = "tag", target = "tags")
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "position", ignore = true)
    Task toDomain(TaskRequestDTO dto);

    @Mapping(target = "title", ignore = true)
    @Mapping(target = "description", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "tags", ignore = true)
    @Mapping(target = "dueDate", ignore = true)
    Task toDomain(ReorderItemDTO dto);

    @Mapping(target = "tag", source = "tags", qualifiedByName = "mapTagsToTagList")
    TaskResponseDTO toDTO(Task task);

    List<TaskResponseDTO> toDTOList(List<Task> tasks);

    @Mapping(source = "tag", target = "tags")
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "position", ignore = true)
    void updateEntityFromDto(TaskRequestDTO dto, @MappingTarget Task entity);

    @Named("mapTagsToTagList")
    default List<Tag> mapTagsToTagList(Set<Tag> tags) {
        return tags == null ? Collections.emptyList() : new ArrayList<>(tags);
    }

    // String → TaskStatus (usa fromValue)
    default TaskStatus map(String value) {
        if (value == null || value.isBlank())
            return null;
        TaskStatus status = TaskStatus.fromValue(value);
        if (status == null)
            throw new IllegalArgumentException("Invalid status: " + value);
        return status;
    }

    // TaskStatus → String (usa getValue)
    default String map(TaskStatus status) {
        return status != null ? status.getValue() : null;
    }

    default Set<Tag> map(List<Tag> tagList) {
        return tagList == null ? null : new HashSet<>(tagList);
    }
}
