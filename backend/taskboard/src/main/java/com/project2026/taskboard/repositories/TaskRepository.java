package com.project2026.taskboard.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.project2026.taskboard.model.Task;
@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByStatus(String status);
    List<Task> findByIdTasks(Long id);
    List<Task> findByDescription(String description);
    List<Task> findByTitle(String title);
}