package com.project2026.taskboard.application.usecases;

import java.util.List;

import com.project2026.taskboard.domain.models.Task;

public interface TaskUseCase {

    public List<Task> getAllTasks();

    Task getTaskById(Long id);

    public Task createTask(Task createdDto);

    public Task updateTask(Long id, Task updated, String ifMatchEtag);

    public void deleteTask(Long id, String ifMatchEtag);

    /**
     * Restaura una tarea borrada (borrado suave) y la devuelve. Lanza
     * EntityNotFoundException si no existe.
     */
    Task restoreTask(Long id);

    /**
     * Reordena y reubica varias tareas en una sola operación. Devuelve las
     * entidades guardadas (con su @Version actualizada) para que el cliente
     * pueda sincronizar su ETag y evitar un 412 en el siguiente PUT.
     */
    List<Task> reorder(List<Task> tasks);

}
