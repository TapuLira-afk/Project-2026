package com.project2026.taskboard.infraestructure.adaptaters.in.mappers;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagResponseDTO;

@Mapper(componentModel = "spring")
public interface TagRestMapper {

    @Mapping(target = "id", ignore = true)
    Tag toDomain(TagRequestDTO request);

    TagResponseDTO toResponseDTO(Tag tag);

    // MapStruct usará automáticamente toResponseDTO para cada elemento
    List<TagResponseDTO> toDTOList(List<Tag> tags);

    TagRequestDTO toRequestDTO(TagResponseDTO response);

    @Mapping(target = "id", ignore = true)
    TagResponseDTO toResponseDTO(TagRequestDTO request);

    @Mapping(target = "id", ignore = true)
    void updateEntity(TagRequestDTO request, @MappingTarget Tag tag);
}