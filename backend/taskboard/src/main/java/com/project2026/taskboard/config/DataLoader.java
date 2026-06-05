package com.project2026.taskboard.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.project2026.taskboard.model.Task;
import com.project2026.taskboard.repositories.TaskRepository;

@Component
public class DataLoader implements CommandLineRunner {
    private final TaskRepository repo;

    public DataLoader(TaskRepository repo) {
        this.repo = repo;
    }

    @Override
    public void run(String... args) {
        repo.save(new Task(null, "Aprender Angular", "Estudiar componentes", "To Do"));
        repo.save(new Task(null, "Configurar Docker", "Crear Dockerfile", "In Progress"));
        repo.save(new Task(null, "Instalar Bootstrap", "Ya hecho", "Done"));
    }
}