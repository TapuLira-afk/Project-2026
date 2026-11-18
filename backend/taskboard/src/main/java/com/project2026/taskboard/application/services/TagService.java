package com.project2026.taskboard.application.services;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.project2026.taskboard.application.usecases.TagUseCase;
import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.infraestructure.repositories.TagRepository;

import org.springframework.transaction.annotation.Transactional;

@Service("tagService")
@Transactional
public class TagService implements TagUseCase {
    private final TagRepository tagRepository;

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    // Crear una nueva etiqueta
    @Override
    public Tag createTag(String name) {
        if (tagRepository.existsByName(name)) {
            throw new IllegalArgumentException("The tag already exists");
        }
        Tag tag = new Tag();
        tag.setName(name);
        return tagRepository.save(tag);
    }

    // Listar todas las etiquetas
    @Override
    @Transactional(readOnly = true)
    public List<Tag> getTags() {
        return tagRepository.findAll();
    }

    // Buscar una etiqueta por nombre (sin crearla)
    @Override
    @Transactional(readOnly = true)
    public Optional<Tag> searchTag(String name) {
        return tagRepository.findByName(name);
    }

    // Obtener o crear si no existe (útil para asignar etiquetas a tareas)
    @Override
    public Tag getOrCreateTag(String name) {
        return tagRepository.findByName(name)
                .orElseGet(() -> {
                    Tag newTag = new Tag();
                    newTag.setName(name);
                    return tagRepository.save(newTag);
                });
    }

    // Eliminar una etiqueta
    @Override
    public void deleteTag(Long id) {
        tagRepository.deleteById(id);
    }
}
