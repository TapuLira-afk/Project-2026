package com.project2026.taskboard.infraestructure.adaptaters.in.mappers;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagResponseDTO;

class TagRestMapperImplTest {

    private final TagRestMapperImpl mapper = new TagRestMapperImpl();

    // ---- toDomain ----
    @Test
    void toDomain_shouldReturnNull_whenRequestIsNull() {
        assertThat(mapper.toDomain(null)).isNull();
    }

    @Test
    void toDomain_shouldMapName_whenRequestIsValid() {
        TagRequestDTO dto = new TagRequestDTO("Urgente");
        Tag result = mapper.toDomain(dto);
        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo("Urgente");
        assertThat(result.getId()).isNull(); // id no se mapea
    }

    // ---- toResponseDTO(Tag) ----
    @Test
    void toResponseDTO_fromTag_shouldReturnNull_whenTagIsNull() {
        assertThat(mapper.toResponseDTO((Tag) null)).isNull();
    }

    @Test
    void toResponseDTO_fromTag_shouldMapIdAndName() {
        Tag tag = new Tag();
        tag.setId(1L);
        tag.setName("Urgente");
        TagResponseDTO dto = mapper.toResponseDTO(tag);
        assertThat(dto).isNotNull();
        assertThat(dto.id()).isEqualTo(1L);
        assertThat(dto.name()).isEqualTo("Urgente");
    }

    // ---- toDTOList ----
    @Test
    void toDTOList_shouldReturnNull_whenListIsNull() {
        assertThat(mapper.toDTOList(null)).isNull();
    }

    @Test
    void toDTOList_shouldReturnEmptyList_whenListIsEmpty() {
        assertThat(mapper.toDTOList(List.of())).isEmpty();
    }

    @Test
    void toDTOList_shouldMapAllTags() {
        Tag tag1 = new Tag();
        tag1.setId(1L);
        tag1.setName("A");
        Tag tag2 = new Tag();
        tag2.setId(2L);
        tag2.setName("B");
        List<TagResponseDTO> result = mapper.toDTOList(List.of(tag1, tag2));
        assertThat(result).hasSize(2);
        assertThat(result.get(0).name()).isEqualTo("A");
        assertThat(result.get(1).name()).isEqualTo("B");
    }

    // ---- toRequestDTO ----
    @Test
    void toRequestDTO_shouldReturnNull_whenResponseIsNull() {
        assertThat(mapper.toRequestDTO(null)).isNull();
    }

    @Test
    void toRequestDTO_shouldMapName() {
        TagResponseDTO response = new TagResponseDTO(1L, "Urgente");
        TagRequestDTO result = mapper.toRequestDTO(response);
        assertThat(result).isNotNull();
        assertThat(result.name()).isEqualTo("Urgente");
    }

    // ---- toResponseDTO(TagRequestDTO) ----
    @Test
    void toResponseDTO_fromRequest_shouldReturnNull_whenRequestIsNull() {
        assertThat(mapper.toResponseDTO((TagRequestDTO) null)).isNull();
    }

    @Test
    void toResponseDTO_fromRequest_shouldMapNameAndNullId() {
        TagRequestDTO request = new TagRequestDTO("Urgente");
        TagResponseDTO result = mapper.toResponseDTO(request);
        assertThat(result).isNotNull();
        assertThat(result.id()).isNull();
        assertThat(result.name()).isEqualTo("Urgente");
    }

    // ---- updateEntity ----
    @Test
    void updateEntity_shouldDoNothing_whenRequestIsNull() {
        Tag tag = new Tag();
        tag.setName("Old");
        mapper.updateEntity(null, tag);
        assertThat(tag.getName()).isEqualTo("Old");
    }

    @Test
    void updateEntity_shouldUpdateName() {
        Tag tag = new Tag();
        tag.setName("Old");
        TagRequestDTO request = new TagRequestDTO("New");
        mapper.updateEntity(request, tag);
        assertThat(tag.getName()).isEqualTo("New");
    }
}