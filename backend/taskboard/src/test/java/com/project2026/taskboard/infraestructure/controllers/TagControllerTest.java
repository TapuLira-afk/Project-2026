package com.project2026.taskboard.infraestructure.controllers;

import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import java.util.Optional;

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
import com.project2026.taskboard.application.usecases.TagUseCase;
import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagResponseDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.TagRestMapper;
import com.project2026.taskboard.infraestructure.controllers.advice.GlobalExceptionHandler;

import jakarta.persistence.EntityNotFoundException;
import tools.jackson.databind.ObjectMapper;

@WebMvcTest(TagController.class)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class TagControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    @Qualifier("tagService")
    private TagUseCase tagService;

    @MockitoBean
    private TagRestMapper tagMapper;

    private Tag tag1;
    private Tag tag2;
    private TagResponseDTO tagResponse1;
    private TagResponseDTO tagResponse2;

    @BeforeEach
    void setUp() {
        tag1 = new Tag("Java");
        tag1.setId(1L);
        tag2 = new Tag("Spring");
        tag2.setId(2L);

        tagResponse1 = new TagResponseDTO(1L, "Java");
        tagResponse2 = new TagResponseDTO(2L, "Spring");
    }

    // ---------- GET ALL TAGS ----------
    @Test
    void getTags_ShouldReturn200() throws Exception {
        List<Tag> tags = List.of(tag1, tag2);
        List<TagResponseDTO> responseDTOs = List.of(tagResponse1, tagResponse2);

        when(tagService.getTags()).thenReturn(tags);
        when(tagMapper.toDTOList(anyList())).thenReturn(responseDTOs);

        String expectedJson = objectMapper.writeValueAsString(responseDTOs);

        mockMvc.perform(get("/api/tags"))
                .andExpect(status().isOk())
                .andExpect(content().json(expectedJson));

        verify(tagService).getTags();
        verify(tagMapper).toDTOList(tags);
    }

    // ---------- SEARCH TAG BY NAME ----------
    @Test
    void searchTag_WhenExists_ShouldReturn200() throws Exception {
        String tagName = "Java";
        when(tagService.searchTag(tagName)).thenReturn(Optional.of(tag1));
        when(tagMapper.toResponseDTO(tag1)).thenReturn(tagResponse1);

        String expectedJson = objectMapper.writeValueAsString(tagResponse1);

        mockMvc.perform(get("/api/tags/{tagName}", tagName))
                .andExpect(status().isOk())
                .andExpect(content().json(expectedJson));

        verify(tagService).searchTag(tagName);
        verify(tagMapper).toResponseDTO(tag1);
    }

    @Test
    void searchTag_WhenNotFound_ShouldReturn404() throws Exception {
        String tagName = "NonExistent";
        when(tagService.searchTag(tagName)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/tags/{tagName}", tagName))
                .andExpect(status().isNotFound());

        verify(tagService).searchTag(tagName);
        // No se llama al mapper
        verify(tagMapper, org.mockito.Mockito.never()).toResponseDTO(org.mockito.ArgumentMatchers.any(Tag.class));
    }

    // ---------- CREATE TAG ----------
    @Test
    void createTag_WhenValid_ShouldReturn201() throws Exception {
        TagRequestDTO requestDto = new TagRequestDTO("NewTag");
        Tag savedTag = new Tag("NewTag");
        savedTag.setId(3L);

        when(tagService.createTag(requestDto.name())).thenReturn(savedTag);

        String requestJson = objectMapper.writeValueAsString(requestDto);
        String expectedJson = objectMapper.writeValueAsString(savedTag);

        mockMvc.perform(post("/api/tags")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestJson))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/tags/3"))
                .andExpect(content().json(expectedJson));

        verify(tagService).createTag("NewTag");
    }

    @Test
    void createTag_WithBlankName_ShouldReturn400() throws Exception {
        String requestJson = "{\"name\":\"\"}";

        mockMvc.perform(post("/api/tags")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.name").exists());
    }

    // ---------- GET OR CREATE TAG ----------
    @Test
    void getOrCreateTag_ShouldReturn200() throws Exception {
        TagRequestDTO requestDto = new TagRequestDTO("ExistingTag");
        when(tagService.getOrCreateTag(requestDto.name())).thenReturn(tag1);
        when(tagMapper.toResponseDTO(tag1)).thenReturn(tagResponse1);

        String requestJson = objectMapper.writeValueAsString(requestDto);
        String expectedJson = objectMapper.writeValueAsString(tagResponse1);

        mockMvc.perform(post("/api/tags/get-or-create")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestJson))
                .andExpect(status().isOk())
                .andExpect(content().json(expectedJson));

        verify(tagService).getOrCreateTag("ExistingTag");
        verify(tagMapper).toResponseDTO(tag1);
    }

    @Test
    void getOrCreateTag_WithInvalidName_ShouldReturn400() throws Exception {
        String requestJson = "{\"name\":null}";

        mockMvc.perform(post("/api/tags/get-or-create")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists());
    }

    // ---------- DELETE TAG ----------
    @Test
    void deleteTag_ShouldReturn204() throws Exception {
        Long tagId = 1L;

        mockMvc.perform(delete("/api/tags/{id}", tagId))
                .andExpect(status().isNoContent());

        verify(tagService).deleteTag(tagId);
    }

    @Test
    void deleteTag_WhenNotFound_ShouldReturn404() throws Exception {
        Long tagId = 99L;
        doThrow(new EntityNotFoundException("Tag not found"))
                .when(tagService).deleteTag(tagId);

        mockMvc.perform(delete("/api/tags/{id}", tagId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Resource not found"));
    }
}