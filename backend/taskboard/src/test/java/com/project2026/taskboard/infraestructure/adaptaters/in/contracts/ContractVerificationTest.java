package com.project2026.taskboard.infraestructure.adaptaters.in.contracts;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.TestTemplate;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.infraestructure.repositories.TaskRepository;

import au.com.dius.pact.provider.junit5.HttpTestTarget;
import au.com.dius.pact.provider.junit5.PactVerificationContext;
import au.com.dius.pact.provider.junit5.PactVerificationInvocationContextProvider;
import au.com.dius.pact.provider.junitsupport.Provider;
import au.com.dius.pact.provider.junitsupport.State;
import au.com.dius.pact.provider.junitsupport.loader.PactBroker;
import au.com.dius.pact.provider.junitsupport.loader.PactBrokerAuth;
import au.com.dius.pact.provider.junitsupport.loader.PactBrokerConsumerVersionSelectors;
import au.com.dius.pact.provider.junitsupport.loader.SelectorBuilder;
import au.com.dius.pact.provider.spring.junit5.PactVerificationSpringProvider;

@Disabled
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
@ActiveProfiles("test")
@Provider("api-spring-boot")
@ExtendWith(PactVerificationSpringProvider.class)
@PactBroker(url = "${PACT_BROKER_URL}", authentication = @PactBrokerAuth(token = "${PACT_BROKER_TOKEN}"))
public class ContractVerificationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    // El ciclo de vida lo gestiona la extension @Testcontainers + @Container,
    // por eso se suprime el falso positivo de resource leak del compilador JDT.
    @Container
    @SuppressWarnings("resource")
    private static final PostgreSQLContainer postgreSQLContainer = new PostgreSQLContainer("postgres:16.1-alpine")
            .withDatabaseName("taskboard")
            .withUsername("tapulira")
            .withPassword("test")
            .withReuse(false);

    @DynamicPropertySource
    static void registerPgProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgreSQLContainer::getJdbcUrl);
        registry.add("spring.datasource.username", postgreSQLContainer::getUsername);
        registry.add("spring.datasource.password", postgreSQLContainer::getPassword);
    }

    @BeforeEach
    void setUp(PactVerificationContext context) {
        context.setTarget(new HttpTestTarget("localhost", port, "/"));
        jdbcTemplate.execute("TRUNCATE TABLE task_tag, tag, task RESTART IDENTITY CASCADE");
    }

    @PactBrokerConsumerVersionSelectors
    public static SelectorBuilder consumerVersionSelectors() {
        return new SelectorBuilder()
                .mainBranch()
                .deployedOrReleased();
    }

    @TestTemplate
    @ExtendWith(PactVerificationInvocationContextProvider.class)
    void pactVerificationTestTemplate(PactVerificationContext context) {
        context.verifyInteraction();
    }

    @State("there are tasks")
    public void thereAreTasks() {
        taskRepository.save(new Task("Example1", "", TaskStatus.DONE));
        taskRepository.save(new Task("Example2", "", TaskStatus.TODO));
        taskRepository.save(new Task("Example3", "", TaskStatus.IN_PROGRESS));
    }

    @State("system ready to create")
    public void systemReadyCreate() {
        // no-op
    }

    @State("system ready to update")
    public void systemReadyUpdate() {
        jdbcTemplate.update(
                "INSERT INTO task (id, title, description, status, version) VALUES (1, 'Example10', 'Initial', 'DONE', 1)");
    }

    @State("system ready to delete")
    public void systemReadyDelete() {
        jdbcTemplate.update(
                "INSERT INTO task (id, title, description, status, version) VALUES (1, 'Example11', 'To delete', 'DONE', 1)");
    }

    @TestConfiguration
    static class TestConfig {
        @Bean
        @Primary
        @Qualifier("httpRepo")
        public TaskUseCase testTaskUseCase(TaskRepository repository) {
            return new TaskUseCase() {
                @Override
                public List<Task> getAllTasks() {
                    return repository.findAll();
                }

                @Override
                public Task getTaskById(Long id) {
                    return repository.findById(id).orElse(null);
                }

                @Override
                public Task createTask(Task task) {
                    return repository.save(task);
                }

                @Override
                public Task updateTask(Long id, Task updated, String ifMatchEtag) {
                    Task existing = repository.findById(id).orElseThrow();
                    existing.setTitle(updated.getTitle());
                    existing.setDescription(updated.getDescription());
                    existing.setStatus(updated.getStatus());
                    return repository.save(existing);
                }

                @Override
                public void deleteTask(Long id, String ifMatchEtag) {
                    repository.deleteById(id);
                }

                @Override
                public Task restoreTask(Long id) {
                    Task existing = repository.findById(id).orElseThrow();
                    existing.setDeleted(false);
                    return repository.save(existing);
                }

                @Override
                public List<Task> reorder(List<Task> tasks) {
                    List<Task> saved = new java.util.ArrayList<>();
                    tasks.forEach(item -> repository.findById(item.getId()).ifPresent(existing -> {
                        existing.setPosition(item.getPosition());
                        if (item.getStatus() != null) {
                            existing.setStatus(item.getStatus());
                        }
                        saved.add(repository.save(existing));
                    }));
                    return saved;
                }
            };
        }
    }
}
