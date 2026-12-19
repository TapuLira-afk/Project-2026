package com.project2026.taskboard.infraestructure.repositories;

import java.util.ArrayList;
import java.util.List;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;

@SpringBootTest
@Testcontainers
@ActiveProfiles("test")
@Transactional
// @TestPropertySource(properties = "spring.jpa.hibernate.ddl-auto=create-drop")
class TaskRepositoryTest {

    // Lifecycle is managed by @Testcontainers/@Container (JUnit 5 stops the container after the suite),
    // so the resource-leak warning is a false positive for this static shared field.
    @SuppressWarnings("resource")
    @Container
    static final PostgreSQLContainer postgreSQLContainer = new PostgreSQLContainer("postgres:16.1-alpine")
            .withDatabaseName("taskboard")
            .withUsername("tapulira")
            .withPassword("test")
            .withReuse(false);

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgreSQLContainer::getJdbcUrl);
        registry.add("spring.datasource.username", postgreSQLContainer::getUsername);
        registry.add("spring.datasource.password", postgreSQLContainer::getPassword);
    }

    @Autowired
    private TaskRepository taskRepository;

    private List<Task> tasksTest;

    @BeforeEach
    void setUp() {
        tasksTest = new ArrayList<>();
        tasksTest.add(new Task("Example1", "Desc1", TaskStatus.DONE));
        tasksTest.add(new Task("Example2", "Desc2", TaskStatus.TODO));
        tasksTest.add(new Task("Example3", "Desc3", TaskStatus.IN_PROGRESS));
    }

    @Test
    void testcontainerIsRunning() {
        assertThat(postgreSQLContainer.isRunning()).isTrue();
    }

    @Test
    void savedTasks() {
        List<Task> tasksSaved = taskRepository.saveAll(tasksTest);

        assertThat(tasksSaved).hasSize(tasksTest.size());

        for (int i = 0; i < tasksSaved.size(); i++) {
            assertThat(tasksSaved.get(i).getTitle()).isEqualTo(tasksTest.get(i).getTitle());
            assertThat(tasksSaved.get(i).getDescription()).isEqualTo(tasksTest.get(i).getDescription());
            assertThat(tasksSaved.get(i).getStatus()).isEqualTo(tasksTest.get(i).getStatus());
        }
    }

    @Test
    void findAllTasks() {
        List<Task> tasksSaved = taskRepository.saveAll(tasksTest);

        List<Task> tasks = taskRepository.findAll();

        assertThat(tasks).isEqualTo(tasksSaved);
    }

    @Test
    void updateTask() {
        List<Task> tasksSaved = taskRepository.saveAll(tasksTest);

        Task taskUpdated = tasksSaved.get(1);

        taskUpdated.setDescription("tests2");
        taskUpdated.setTitle("tests2");
        taskUpdated.setStatus(TaskStatus.DONE);

        taskRepository.save(taskUpdated);

        assertEquals(tasksSaved.get(1), taskUpdated);
    }

    @Test
    void deleteTask() {
        List<Task> tasksSaved = taskRepository.saveAll(tasksTest);

        Task taskDeleted = tasksSaved.get(2);

        taskRepository.delete(taskDeleted);

        assertThat(taskRepository.findById(taskDeleted.getId())).isEmpty();
    }
}