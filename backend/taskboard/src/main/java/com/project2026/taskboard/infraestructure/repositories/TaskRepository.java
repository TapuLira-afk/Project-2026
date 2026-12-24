package com.project2026.taskboard.infraestructure.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;

public interface TaskRepository extends JpaRepository<Task, Long> {
    @EntityGraph(attributePaths = "tags")
    List<Task> findByStatus(TaskStatus status);

    @EntityGraph(attributePaths = "tags")
    List<Task> findByDescription(String description);

    @EntityGraph(attributePaths = "tags")
    List<Task> findByTitle(String title);

    // --- JOIN FETCH con DISTINCT (evita duplicados) ---
    @Query("SELECT DISTINCT t FROM Task t LEFT JOIN FETCH t.tags WHERE t.id = :id")
    Optional<Task> findByIdWithTags(@Param("id") Long id);

    @Query("SELECT DISTINCT t FROM Task t LEFT JOIN FETCH t.tags")
    List<Task> findAllWithTags();

    // --- Borrado suave: solo tareas no borradas ---
    List<Task> findAllByDeletedFalse(Sort sort);

    List<Task> findAllByDeletedFalse();

    @Query(value = "SELECT * FROM task WHERE status::text = :status AND deleted = false", nativeQuery = true)
    List<Task> findByStatusNative(@Param("status") String status);
}