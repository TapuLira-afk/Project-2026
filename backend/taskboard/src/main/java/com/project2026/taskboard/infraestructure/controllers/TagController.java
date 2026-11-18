package com.project2026.taskboard.infraestructure.controllers;

import java.net.URI;
import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project2026.taskboard.application.usecases.TagUseCase;
import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TagResponseDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.TagRestMapper;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/tags")
public class TagController {

    private final TagUseCase tagService;
    private final TagRestMapper tagMapper;

    public TagController(@Qualifier("tagService") TagUseCase tagService, TagRestMapper tagMapper) {
        this.tagService = tagService;
        this.tagMapper = tagMapper;
    }

    @Operation(summary = "Obtener todas los tags", description = "Devuelve todos los tags", operationId = "getTags", tags = {
            "Tags" })
    @GetMapping
    public ResponseEntity<List<TagResponseDTO>> getTags() {
        List<TagResponseDTO> tags = tagMapper.toDTOList(tagService.getTags());
        return ResponseEntity.ok(tags);
    }

    @Operation(summary = "Buscar tag por nombre", description = "Devuelve un tag según su nombre", operationId = "searchTag", tags = {
            "Tags" })
    @GetMapping("/{tagName}")
    public ResponseEntity<TagResponseDTO> searchTag(@PathVariable String tagName) {
        return tagService.searchTag(tagName)
                .map(tag -> ResponseEntity.ok(tagMapper.toResponseDTO(tag)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @Operation(summary = "Crear un tag", description = "Crea un nuevo tag", operationId = "createTag", tags = {
            "Tags" })
    @PostMapping
    public ResponseEntity<Tag> createTag(@Valid @RequestBody TagRequestDTO createdDto) {
        Tag saved = tagService.createTag(createdDto.name());
        URI location = URI.create("/api/tags/" + saved.getId());

        return ResponseEntity.created(location).body(saved);
    }

    @Operation(summary = "Obtener o crear tag", description = "Busca un tag por nombre o lo crea si no existe", operationId = "getOrCreateTag", tags = {
            "Tags" })
    // POST /api/tags/get-or-create -> busca o crea
    @PostMapping("/get-or-create")
    public ResponseEntity<TagResponseDTO> getOrCreateTag(@Valid @RequestBody TagRequestDTO dto) {
        Tag tag = tagService.getOrCreateTag(dto.name());
        return ResponseEntity.ok(tagMapper.toResponseDTO(tag));
    }

    @Operation(summary = "Eliminar tag", description = "Elimina un tag por su identificador", operationId = "deleteTag", tags = {
            "Tags" })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTag(@PathVariable Long id) {

        tagService.deleteTag(id);
        return ResponseEntity.noContent().build();
    }
}