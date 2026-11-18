import { Injectable } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Task } from '../models/task';
import { Column } from '../models/column';
import { TaskMovement } from '../models/task-movement';


@Injectable({
  providedIn: 'root',
})
export class TaskMovementService implements TaskMovement {

  moveTask(event: CdkDragDrop<Task[]>): boolean {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return false;
    }
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );
    return true;
  }

  getNewStatusTask(task: Task, columns: Column[]): string | undefined {
    return columns.find(col => col.tasks?.find(t => t === task))?.name;
  }

  moveTaskWithinList(tasks: Task[], task: Task, direction: number): Task[] {
    const currentIndex = tasks.indexOf(task);
    if (currentIndex === -1) return tasks;
    const newIndex = currentIndex + direction;
    if (newIndex < 0 || newIndex >= tasks.length) return tasks;
    const updated = [...tasks];
    [updated[currentIndex], updated[newIndex]] = [updated[newIndex], updated[currentIndex]];
    return updated;
  }

  moveTaskToColumn(tasks: Task[], task: Task, newStatus: string): Task[] {
    const updatedTask = { ...task, status: newStatus };
    const filtered = tasks.filter(t => t.id !== task.id);
    let insertIndex = filtered.length;
    for (let i = filtered.length - 1; i >= 0; i--) {
      if (filtered[i].status === newStatus) {
        insertIndex = i + 1;
        break;
      }
    }
    const newList = [...filtered];
    newList.splice(insertIndex, 0, updatedTask);
    return newList;
  }

  handleKeydown(
    event: KeyboardEvent,
    task: Task,
    colIndex: number,
    taskIndex: number,
    columns: Column[],
    currentTasks: Task[]
  ): { newTasks: Task[]; taskMoved: boolean; movedTask?: Task } {
    // Validar columna
    if (colIndex < 0 || colIndex >= columns.length) {
      return { newTasks: currentTasks, taskMoved: false };
    }
    const currentCol = columns[colIndex];
    // Asegurar que tasks sea un array (puede ser undefined)
    const tasksInCol = currentCol.tasks ?? [];
    // Validar índice de tarea y que coincida con la tarea esperada
    if (taskIndex < 0 || taskIndex >= tasksInCol.length || tasksInCol[taskIndex] !== task) {
      return { newTasks: currentTasks, taskMoved: false };
    }

    let newTasks = currentTasks;
    let moved = false;
    let movedTask: Task | undefined;

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        if (taskIndex > 0) {
          newTasks = this.moveTaskWithinList(currentTasks, task, -1);
          moved = true;
          movedTask = task;
        }
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (taskIndex < tasksInCol.length - 1) {
          newTasks = this.moveTaskWithinList(currentTasks, task, 1);
          moved = true;
          movedTask = task;
        }
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (colIndex > 0) {
          const newStatus = columns[colIndex - 1].name;
          newTasks = this.moveTaskToColumn(currentTasks, task, newStatus);
          movedTask = newTasks.find(t => t.id === task.id);
          moved = true;
        }
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (colIndex < columns.length - 1) {
          const newStatus = columns[colIndex + 1].name;
          newTasks = this.moveTaskToColumn(currentTasks, task, newStatus);
          movedTask = newTasks.find(t => t.id === task.id);
          moved = true;
        }
        break;
      default:
        break;
    }

    return { newTasks, taskMoved: moved, movedTask };
  }
}