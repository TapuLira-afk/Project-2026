package com.project2026.taskboard.application.services;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.project2026.taskboard.domain.models.Tag;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.domain.models.TaskStatus;
import com.project2026.taskboard.helper.TaskTestFactory;
import com.project2026.taskboard.infraestructure.repositories.TaskRepository;

import jakarta.persistence.EntityNotFoundException;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

        @Mock
        private TaskRepository taskRepository;

        @Mock
        private TagService tagService;

        @InjectMocks
        private TaskServiceImpl taskService;

        // ========== TESTS EXISTENTES ==========

        @Test
        void findAll_ShouldReturnList() {
                List<Task> listTasks = TaskTestFactory.getTasks();
                when(taskRepository.findAllByDeletedFalse(any(Sort.class))).thenReturn(listTasks);
                List<Task> result = taskService.getAllTasks();
                assertNotNull(result);
                assertEquals(3, result.size());
                verify(taskRepository, times(1)).findAllByDeletedFalse(any(Sort.class));
        }

        @Test
        void findAll_ShouldThrowException_WhenRepositoryFails() {
                when(taskRepository.findAllByDeletedFalse(any(Sort.class))).thenThrow(RuntimeException.class);
                assertThrows(RuntimeException.class, () -> taskService.getAllTasks());
                verify(taskRepository, times(1)).findAllByDeletedFalse(any(Sort.class));
        }

        @Test
        void create_ShouldReturnSavedTask() {
                Task taskTest = new Task("tituloTest4", "descripcion4", TaskStatus.IN_PROGRESS);
                taskTest.setId(1L);
                when(taskRepository.save(any(Task.class))).thenReturn(taskTest);
                Task result = taskService.createTask(taskTest);
                assertNotNull(result);
                assertEquals(taskTest, result);
                verify(taskRepository, times(1)).save(any(Task.class));
        }

        @Test
        void create_ShouldThrowException_WhenRepositoryFails() {
                Task task = new Task("tituloTest7", "descripcion7", TaskStatus.TODO);
                when(taskRepository.save(any(Task.class))).thenThrow(RuntimeException.class);
                assertThrows(RuntimeException.class, () -> taskService.createTask(task));
                verify(taskRepository, times(1)).save(any(Task.class));
        }

        @Test
        void update_WhenTaskExistsAndEtagMatches_ShouldUpdateAndReturn() {
                Long id = 1L;
                Task existing = new Task("Old title", "Old desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                Task updatedData = new Task("New title", "New desc", TaskStatus.IN_PROGRESS);
                updatedData.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                Task result = taskService.updateTask(id, updatedData, "\"1\"");

                assertNotNull(result);
                assertEquals("New title", result.getTitle());
                assertEquals("New desc", result.getDescription());
                assertEquals(TaskStatus.IN_PROGRESS, result.getStatus());
                assertEquals(1, result.getVersion());
                verify(taskRepository).save(existing);
                verifyNoInteractions(tagService);
        }

        @Test
        void update_WhenTaskNotFound_ShouldThrowEntityNotFoundException() {
                Long id = 99L;
                when(taskRepository.findById(id)).thenReturn(Optional.empty());
                assertThrows(EntityNotFoundException.class,
                                () -> taskService.updateTask(id, new Task(), "\"1\""));
                verify(taskRepository, never()).save(any());
        }

        @Test
        void update_WhenEtagMismatch_ShouldThrowPreconditionFailed() {
                Long id = 1L;
                Task existing = new Task("Old", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                Task updatedData = new Task("New", "Desc", TaskStatus.DONE);
                updatedData.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                                () -> taskService.updateTask(id, updatedData, "\"2\""));

                assertEquals(HttpStatus.PRECONDITION_FAILED, exception.getStatusCode());
                assertTrue(exception.getReason().contains("Current version: 1"));
                verify(taskRepository, never()).save(any());
        }

        @Test
        void update_ShouldThrowException_WhenRepositoryFailsOnSave() {
                Long id = 1L;
                Task existing = new Task("Old", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                Task updatedData = new Task("New", "Desc", TaskStatus.DONE);
                updatedData.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenThrow(RuntimeException.class);

                assertThrows(RuntimeException.class,
                                () -> taskService.updateTask(id, updatedData, "\"1\""));
                verify(taskRepository, times(1)).save(any(Task.class));
        }

        @Test
        void delete_WhenEtagMatches_ShouldMarkAsDeletedAndSave() {
                Long id = 1L;
                Task existing = new Task("Title", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);
                String ifMatch = "\"1\"";

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                assertDoesNotThrow(() -> taskService.deleteTask(id, ifMatch));
                assertTrue(existing.isDeleted(), "El borrado debe marcar la tarea como borrada");
                verify(taskRepository).save(existing);
                verify(taskRepository, never()).delete(any());
        }

        @Test
        void delete_WhenEtagMismatch_ShouldThrowPreconditionFailed() {
                Long id = 1L;
                Task existing = new Task("Title", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);
                String ifMatch = "\"2\"";

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                                () -> taskService.deleteTask(id, ifMatch));

                assertEquals(HttpStatus.PRECONDITION_FAILED, exception.getStatusCode());
                assertTrue(exception.getReason().contains("Current version: 1"));
                verify(taskRepository, never()).delete(any());
                verify(taskRepository, never()).save(any());
        }

        @Test
        void delete_WhenTaskNotFound_ShouldThrowEntityNotFoundException() {
                Long id = 99L;
                when(taskRepository.findById(id)).thenReturn(Optional.empty());
                assertThrows(EntityNotFoundException.class,
                                () -> taskService.deleteTask(id, "\"1\""));
                verify(taskRepository, never()).delete(any());
                verify(taskRepository, never()).save(any());
        }

        @Test
        void delete_WhenIfMatchIsStar_ShouldMarkAsDeletedAndSave() {
                Long id = 1L;
                Task existing = new Task("Title", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                assertDoesNotThrow(() -> taskService.deleteTask(id, "*"));
                assertTrue(existing.isDeleted());
                verify(taskRepository).save(existing);
                verify(taskRepository, never()).delete(any());
        }

        // ========== BORRADO SUAVE (F1: deshacer borrado) ==========

        @Test
        void restore_WhenDeleted_ShouldReactivateAndReturn() {
                Long id = 1L;
                Task deleted = new Task("Title", "Desc", TaskStatus.TODO);
                deleted.setId(id);
                deleted.setVersion(1);
                deleted.setDeleted(true);

                when(taskRepository.findById(id)).thenReturn(Optional.of(deleted));
                when(taskRepository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

                Task result = taskService.restoreTask(id);

                assertNotNull(result);
                assertFalse(result.isDeleted(), "La tarea restaurada no debe seguir borrada");
                verify(taskRepository).save(deleted);
        }

        @Test
        void restore_WhenTaskNotFound_ShouldThrowEntityNotFoundException() {
                Long id = 99L;
                when(taskRepository.findById(id)).thenReturn(Optional.empty());

                assertThrows(EntityNotFoundException.class, () -> taskService.restoreTask(id));
                verify(taskRepository, never()).save(any());
        }

        @Test
        void restore_WhenAlreadyActive_ShouldReturnWithoutSaving() {
                Long id = 1L;
                Task active = new Task("Title", "Desc", TaskStatus.TODO);
                active.setId(id);
                active.setVersion(1);

                when(taskRepository.findById(id)).thenReturn(Optional.of(active));

                Task result = taskService.restoreTask(id);

                assertNotNull(result);
                assertFalse(result.isDeleted());
                verify(taskRepository, never()).save(any());
        }

        @Test
        void getTaskById_WhenDeleted_ShouldReturnNull() {
                Long id = 1L;
                Task deleted = new Task("Title", "Desc", TaskStatus.TODO);
                deleted.setId(id);
                deleted.setDeleted(true);

                when(taskRepository.findById(id)).thenReturn(Optional.of(deleted));

                assertNull(taskService.getTaskById(id));
        }

        // ========== NUEVOS TESTS PARA CUBRIR 100% ==========

        @Test
        void getTaskById_WhenExists_ShouldReturnTask() {
                Long id = 1L;
                Task task = new Task("Title", "Desc", TaskStatus.TODO);
                task.setId(id);
                when(taskRepository.findById(id)).thenReturn(Optional.of(task));
                Task result = taskService.getTaskById(id);
                assertNotNull(result);
                assertEquals(id, result.getId());
        }

        @Test
        void getTaskById_WhenNotExists_ShouldReturnNull() {
                Long id = 99L;
                when(taskRepository.findById(id)).thenReturn(Optional.empty());
                Task result = taskService.getTaskById(id);
                assertNull(result);
        }

        @Test
        void createTask_WithTags_ShouldResolveAndSave() {
                // Crear tags con setter
                Tag tag1 = new Tag();
                tag1.setName("Urgente");
                Tag tag2 = new Tag();
                tag2.setName("Importante");
                Set<Tag> inputTags = Set.of(tag1, tag2);

                Task task = new Task("Title", "Desc", TaskStatus.TODO);
                task.setTags(inputTags);

                // Mock de tagService
                when(tagService.getOrCreateTag(anyString())).thenAnswer(invocation -> {
                        Tag t = new Tag();
                        t.setName(invocation.getArgument(0));
                        return t;
                });
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                Task result = taskService.createTask(task);

                assertNotNull(result);
                assertEquals(2, result.getTags().size());
                verify(tagService, times(2)).getOrCreateTag(anyString());
                verify(taskRepository, times(1)).save(task);
        }

        @Test
        void updateTask_WithWeakEtag_ShouldNormalizeAndSucceed() {
                Long id = 1L;
                Task existing = new Task("Old", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                Task updatedData = new Task("New", "Desc", TaskStatus.DONE);
                updatedData.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                // Weak ETag "W/\"1\""
                Task result = taskService.updateTask(id, updatedData, "W/\"1\"");
                assertNotNull(result);
                assertEquals("New", result.getTitle());
                verify(taskRepository, times(1)).save(existing);
        }

        @Test
        void updateTask_WhenTagsNull_ShouldNotUpdateTags() {
                Long id = 1L;
                Task existing = new Task("Old", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);
                existing.setTags(Set.of(new Tag("OldTag")));

                Task updatedData = new Task("New", "Desc", TaskStatus.DONE);
                updatedData.setId(id);
                updatedData.setTags(null);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                Task result = taskService.updateTask(id, updatedData, "\"1\"");
                assertNotNull(result);
                assertEquals(1, existing.getTags().size());
                verify(taskRepository, times(1)).save(existing);
                verifyNoInteractions(tagService);
        }

        @Test
        void updateTask_WithTags_ShouldResolveAndUpdate() {
                Long id = 1L;
                Task existing = new Task("Old", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);
                existing.setTags(Collections.emptySet());

                Tag newTag = new Tag();
                newTag.setName("NewTag");
                Set<Tag> newTags = Set.of(newTag);
                Task updatedData = new Task("New", "Desc", TaskStatus.DONE);
                updatedData.setId(id);
                updatedData.setTags(newTags);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));
                when(tagService.getOrCreateTag("NewTag")).thenReturn(newTag);
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                Task result = taskService.updateTask(id, updatedData, "\"1\"");

                assertNotNull(result);
                assertEquals(1, result.getTags().size());
                verify(tagService, times(1)).getOrCreateTag("NewTag");
                verify(taskRepository, times(1)).save(existing);
        }

        // Estos tests ya estaban, pero ahora esperan 412 (no 400)
        @Test
        void updateTask_WithInvalidETag_ShouldThrowPreconditionFailed() {
                Long id = 1L;
                Task existing = new Task("Title", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                                () -> taskService.updateTask(id, new Task(), "invalid"));
                assertEquals(HttpStatus.PRECONDITION_FAILED, exception.getStatusCode());
                verify(taskRepository, never()).save(any());
        }

        @Test
        void deleteTask_WithInvalidETag_ShouldThrowPreconditionFailed() {
                Long id = 1L;
                Task existing = new Task("Title", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                                () -> taskService.deleteTask(id, "invalid"));
                assertEquals(HttpStatus.PRECONDITION_FAILED, exception.getStatusCode());
                verify(taskRepository, never()).delete(any());
                verify(taskRepository, never()).save(any());
        }

        @Test
        void updateTask_WithStarETag_ShouldUpdate() {
                Long id = 1L;
                Task existing = new Task("Old", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                Task updatedData = new Task("New", "Desc", TaskStatus.DONE);
                updatedData.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                Task result = taskService.updateTask(id, updatedData, "*");
                assertNotNull(result);
                assertEquals("New", result.getTitle());
                verify(taskRepository, times(1)).save(existing);
        }

        @Test
        void updateTask_WithNullETag_ShouldThrowPreconditionFailed() {
                Long id = 1L;
                Task existing = new Task("Title", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                                () -> taskService.updateTask(id, new Task(), null));
                assertEquals(HttpStatus.PRECONDITION_FAILED, exception.getStatusCode());
                verify(taskRepository, never()).save(any());
        }

        @Test
        void deleteTask_WithNullETag_ShouldThrowPreconditionFailed() {
                Long id = 1L;
                Task existing = new Task("Title", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));

                ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                                () -> taskService.deleteTask(id, null));
                assertEquals(HttpStatus.PRECONDITION_FAILED, exception.getStatusCode());
                verify(taskRepository, never()).delete(any());
        }

        @Test
        void createTask_WithNonEmptyTags_ShouldResolveTags() {
                Tag tag1 = new Tag();
                tag1.setName("Urgente");
                Tag tag2 = new Tag();
                tag2.setName("Importante");
                Set<Tag> inputTags = new HashSet<>(Arrays.asList(tag1, tag2));

                Task task = new Task("Title", "Desc", TaskStatus.TODO);
                task.setTags(inputTags);

                when(tagService.getOrCreateTag(anyString())).thenAnswer(invocation -> {
                        Tag t = new Tag();
                        t.setName(invocation.getArgument(0));
                        return t;
                });
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                Task result = taskService.createTask(task);

                assertNotNull(result);
                assertEquals(2, result.getTags().size());
                verify(tagService, times(2)).getOrCreateTag(anyString());
                verify(taskRepository, times(1)).save(task);
        }

        @Test
        void updateTask_WithNonEmptyTags_ShouldResolveAndSetTags() {
                Long id = 1L;
                Task existing = new Task("Old", "Desc", TaskStatus.TODO);
                existing.setId(id);
                existing.setVersion(1);
                existing.setTags(Collections.emptySet());

                Tag newTag = new Tag();
                newTag.setName("NewTag");
                Set<Tag> newTags = Collections.singleton(newTag);

                Task updatedData = new Task("New", "Desc", TaskStatus.DONE);
                updatedData.setId(id);
                updatedData.setTags(newTags);

                when(taskRepository.findById(id)).thenReturn(Optional.of(existing));
                when(tagService.getOrCreateTag("NewTag")).thenReturn(newTag);
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                Task result = taskService.updateTask(id, updatedData, "\"1\"");

                assertNotNull(result);
                assertEquals(1, result.getTags().size());
                verify(tagService, times(1)).getOrCreateTag("NewTag");
                verify(taskRepository, times(1)).save(existing);
        }

        @Test
        void createTask_WithNullTags_ShouldSaveWithoutResolvingTags() {
                // Arrange
                Task task = new Task("Title", "Desc", TaskStatus.TODO);
                task.setTags(null); // Forzar tags null

                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                // Act
                Task result = taskService.createTask(task);

                // Assert
                assertNotNull(result);
                assertTrue(result.getTags().isEmpty()); // se asigna un set vacío
                verify(tagService, never()).getOrCreateTag(anyString()); // no debe llamar a tagService
                verify(taskRepository, times(1)).save(task);
        }

        // ========== TESTS REORDENACIÓN (F2) ==========

        @Test
        void reorder_ShouldUpdatePositionAndStatusForEachTask() {
                Task item = new Task("Título", "Descripción", TaskStatus.DONE);
                item.setId(1L);
                item.setPosition(0);

                Task existing = new Task("Old", "Old", TaskStatus.TODO);
                existing.setId(1L);

                when(taskRepository.findById(1L)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                taskService.reorder(List.of(item));

                assertEquals(Integer.valueOf(0), existing.getPosition());
                assertEquals(TaskStatus.DONE, existing.getStatus());
                verify(taskRepository, times(1)).save(existing);
        }

        @Test
        void reorder_ShouldKeepStatus_WhenItemStatusIsNull() {
                Task item = new Task();
                item.setId(1L);
                item.setPosition(2);

                Task existing = new Task("Old", "Old", TaskStatus.IN_PROGRESS);
                existing.setId(1L);

                when(taskRepository.findById(1L)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                taskService.reorder(List.of(item));

                assertEquals(Integer.valueOf(2), existing.getPosition());
                assertEquals(TaskStatus.IN_PROGRESS, existing.getStatus());
                verify(taskRepository, times(1)).save(existing);
        }

        @Test
        void reorder_ShouldSkipTask_WhenNotFound() {
                Task item = new Task();
                item.setId(99L);
                item.setPosition(0);

                when(taskRepository.findById(99L)).thenReturn(Optional.empty());

                taskService.reorder(List.of(item));

                verify(taskRepository, never()).save(any(Task.class));
        }

        @Test
        void reorder_ShouldDoNothing_WhenListIsEmpty() {
                taskService.reorder(List.of());

                verifyNoInteractions(taskRepository);
        }

        @Test
        void reorder_ShouldReturnSavedTasks_WhenPersistingEachItem() {
                // El endpoint /reorder incrementa @Version en servidor; para que el
                // cliente pueda sincronizar su versión (y evitar 412 en el siguiente
                // PUT), reorder debe devolver las entidades guardadas.
                Task item = new Task("Título", "Descripción", TaskStatus.TODO);
                item.setId(1L);
                item.setPosition(0);

                Task existing = new Task("Old", "Old", TaskStatus.TODO);
                existing.setId(1L);

                when(taskRepository.findById(1L)).thenReturn(Optional.of(existing));
                when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

                List<Task> result = taskService.reorder(List.of(item));

                assertNotNull(result);
                assertEquals(1, result.size());
                assertSame(existing, result.get(0));
                verify(taskRepository, times(1)).save(existing);
        }
}