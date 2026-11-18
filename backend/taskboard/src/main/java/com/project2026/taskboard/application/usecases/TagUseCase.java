package com.project2026.taskboard.application.usecases;

import java.util.List;
import java.util.Optional;

import com.project2026.taskboard.domain.models.Tag;

public interface TagUseCase {
    public Tag createTag(String name);

    public List<Tag> getTags();

    public Optional<Tag> searchTag(String name);

    public Tag getOrCreateTag(String name);

    public void deleteTag(Long id);
}
