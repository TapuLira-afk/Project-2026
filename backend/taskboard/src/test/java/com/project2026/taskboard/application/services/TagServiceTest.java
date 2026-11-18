package com.project2026.taskboard.application.services;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.infraestructure.repositories.TagRepository;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TagServiceTest {

    @Mock
    private TagRepository tagRepository;

    @InjectMocks
    private TagService tagService;

    @Test
    void createTag_WhenNameDoesNotExist_ShouldSaveAndReturn() {
        String name = "Urgente";
        when(tagRepository.existsByName(name)).thenReturn(false);
        Tag saved = new Tag();
        saved.setName(name);
        when(tagRepository.save(any(Tag.class))).thenReturn(saved);

        Tag result = tagService.createTag(name);
        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo(name);
        verify(tagRepository, times(1)).existsByName(name);
        verify(tagRepository, times(1)).save(any(Tag.class));
    }

    @Test
    void createTag_WhenNameExists_ShouldThrowIllegalArgumentException() {
        String name = "Urgente";
        when(tagRepository.existsByName(name)).thenReturn(true);

        assertThatThrownBy(() -> tagService.createTag(name))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("The tag already exists");
        verify(tagRepository, times(1)).existsByName(name);
        verify(tagRepository, never()).save(any());
    }

    @Test
    void getTags_ShouldReturnList() {
        List<Tag> tags = List.of(new Tag(), new Tag());
        when(tagRepository.findAll()).thenReturn(tags);
        List<Tag> result = tagService.getTags();
        assertThat(result).hasSize(2);
        verify(tagRepository, times(1)).findAll();
    }

    @Test
    void searchTag_WhenExists_ShouldReturnOptional() {
        String name = "Urgente";
        Tag tag = new Tag();
        tag.setName(name);
        when(tagRepository.findByName(name)).thenReturn(Optional.of(tag));
        Optional<Tag> result = tagService.searchTag(name);
        assertThat(result).isPresent();
        assertThat(result.get().getName()).isEqualTo(name);
        verify(tagRepository, times(1)).findByName(name);
    }

    @Test
    void searchTag_WhenNotExists_ShouldReturnEmpty() {
        String name = "NoExiste";
        when(tagRepository.findByName(name)).thenReturn(Optional.empty());
        Optional<Tag> result = tagService.searchTag(name);
        assertThat(result).isEmpty();
        verify(tagRepository, times(1)).findByName(name);
    }

    @Test
    void getOrCreateTag_WhenExists_ShouldReturnExisting() {
        String name = "Urgente";
        Tag existing = new Tag();
        existing.setName(name);
        when(tagRepository.findByName(name)).thenReturn(Optional.of(existing));

        Tag result = tagService.getOrCreateTag(name);
        assertThat(result).isSameAs(existing);
        verify(tagRepository, times(1)).findByName(name);
        verify(tagRepository, never()).save(any());
    }

    @Test
    void getOrCreateTag_WhenNotExists_ShouldCreateAndSave() {
        String name = "Nuevo";
        when(tagRepository.findByName(name)).thenReturn(Optional.empty());
        Tag newTag = new Tag();
        newTag.setName(name);
        when(tagRepository.save(any(Tag.class))).thenReturn(newTag);

        Tag result = tagService.getOrCreateTag(name);
        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo(name);
        verify(tagRepository, times(1)).findByName(name);
        verify(tagRepository, times(1)).save(any(Tag.class));
    }

    @Test
    void deleteTag_ShouldDeleteById() {
        Long id = 1L;
        tagService.deleteTag(id);
        verify(tagRepository, times(1)).deleteById(id);
    }
}