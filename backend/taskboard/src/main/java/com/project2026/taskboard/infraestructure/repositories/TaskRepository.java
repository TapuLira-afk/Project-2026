package com.project2026.taskboard.infraestructure.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByStatus(TaskStatus status);

    List<Task> findByDescription(String description);

    List<Task> findByTitle(String title);

    @Query("SELECT t FROM Task t LEFT JOIN FETCH t.tags WHERE t.id = :id")
    List<Task> findByIdWithTags(@Param("id") Long id);

    @Query("SELECT t FROM Task t JOIN FETCH t.tags")
    List<Task> findAllWithTags();

    @Query(value = "SELECT * FROM task WHERE status::text = :status", nativeQuery = true)
    List<Task> findByStatusNative(@Param("status") String status);
}