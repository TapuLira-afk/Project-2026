import { TaskMovementService } from './task-movement-service';
import { describe, it, expect, beforeEach } from 'vitest';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { Task } from '../models/task';
import { Column } from '../models/column';
import { TestBed } from '@angular/core/testing';

// Helper to create a mock CdkDragDrop event
function createMockDragDropEvent(
  previousData: Task[],
  containerData: Task[],
  previousIndex: number,
  currentIndex: number,
  sameContainer: boolean
): CdkDragDrop<Task[]> {
  const container = { data: containerData } as any;
  const previousContainer = sameContainer ? container : ({ data: previousData } as any);
  return {
    previousContainer,
    container,
    previousIndex,
    currentIndex,
    item: undefined as any,
  } as CdkDragDrop<Task[]>;
}

// Helper to create a mock KeyboardEvent
function createMockKeyboardEvent(key: string): KeyboardEvent {
  return new KeyboardEvent('keydown', { key });
}

describe('TaskMovementService (Integration)', () => {
  let service: TaskMovementService;

  const task1: Task = { id: 1, title: 'A', description: '', status: 'To Do' };
  const task2: Task = { id: 2, title: 'B', description: '', status: 'To Do' };
  const task3: Task = { id: 3, title: 'C', description: '', status: 'In Progress' };
  const task4: Task = { id: 4, title: 'D', description: '', status: 'Done' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TaskMovementService],
    });
    service = TestBed.inject(TaskMovementService);
  });

  describe('moveTask', () => {
    it('should reorder items in the same container and return false', () => {
      const array = [task1, task2, task3, task4];
      const event = createMockDragDropEvent(array, array, 1, 3, true);

      const result = service.moveTask(event);

      expect(result).toBe(false);
      expect(array).toEqual([task1, task3, task4, task2]);
    });

    it('should transfer task between different containers and return true', () => {
      const sourceArray = [task1, task2, task3];
      const targetArray = [task4];
      const event = createMockDragDropEvent(sourceArray, targetArray, 1, 0, false);

      const result = service.moveTask(event);

      expect(result).toBe(true);
      expect(sourceArray).toEqual([task1, task3]);
      expect(targetArray).toEqual([task2, task4]);
    });

    it('should not change array when moving to same index in same container', () => {
      const array = [task1, task2];
      const event = createMockDragDropEvent(array, array, 0, 0, true);

      const result = service.moveTask(event);

      expect(result).toBe(false);
      expect(array).toEqual([task1, task2]);
    });
  });

  describe('getNewStatusTask', () => {
    it('should return the column name where the task is found', () => {
      const columns: Column[] = [
        { name: 'Backlog', tasks: [task1, task2] },
        { name: 'In Progress', tasks: [task3] },
      ];

      const newStatus = service.getNewStatusTask(task2, columns);

      expect(newStatus).toBe('Backlog');
    });

    it('should return undefined if the task is not in any column', () => {
      const columns: Column[] = [
        { name: 'To Do', tasks: [task1] },
        { name: 'Done', tasks: [task4] },
      ];

      const newStatus = service.getNewStatusTask(task3, columns);

      expect(newStatus).toBeUndefined();
    });

    it('should return the first matching column if task appears in multiple', () => {
      const columns: Column[] = [
        { name: 'Backlog', tasks: [task1, task2] },
        { name: 'To Do', tasks: [task2, task3] },
      ];

      const newStatus = service.getNewStatusTask(task2, columns);

      expect(newStatus).toBe('Backlog');
    });

    it('should return undefined if column has no tasks', () => {
      const columns: Column[] = [
        { name: 'Backlog', tasks: [task1] },
        { name: 'Empty Column' }, // no tasks property
      ];

      const newStatus = service.getNewStatusTask(task2, columns);

      expect(newStatus).toBeUndefined();
    });
  });

  describe('moveTaskWithinList', () => {
    it('should move a task up (direction = -1)', () => {
      const tasks = [task1, task2, task3];
      const result = service.moveTaskWithinList(tasks, task2, -1);

      expect(result).toEqual([task2, task1, task3]);
      expect(tasks).toEqual([task1, task2, task3]); // original unchanged
    });

    it('should move a task down (direction = 1)', () => {
      const tasks = [task1, task2, task3];
      const result = service.moveTaskWithinList(tasks, task2, 1);

      expect(result).toEqual([task1, task3, task2]);
    });

    it('should return the same array if task is not found', () => {
      const tasks = [task1, task2];
      const unknownTask: Task = { id: 99, title: 'X', description: '', status: 'To Do' };
      const result = service.moveTaskWithinList(tasks, unknownTask, 1);

      expect(result).toBe(tasks); // same reference
    });

    it('should return the same array when trying to move out of bounds (up)', () => {
      const tasks = [task1, task2];
      const result = service.moveTaskWithinList(tasks, task1, -1);

      expect(result).toEqual([task1, task2]);
    });

    it('should return the same array when trying to move out of bounds (down)', () => {
      const tasks = [task1, task2];
      const result = service.moveTaskWithinList(tasks, task2, 1);

      expect(result).toEqual([task1, task2]);
    });
  });

  describe('moveTaskToColumn', () => {
    it('should move a task to a new status and insert after existing tasks with that status', () => {
      const tasks = [task1, task2, task3, task4];
      const taskToMove = task2;
      const newStatus = 'Done';

      const result = service.moveTaskToColumn(tasks, taskToMove, newStatus);

      expect(result).toHaveLength(4);
      const expected = [task1, task3, task4, { ...task2, status: newStatus }];
      expect(result).toEqual(expected);
      expect(tasks).toEqual([task1, task2, task3, task4]); // original unchanged
      const moved = result.find(t => t.id === task2.id)!;
      expect(moved.status).toBe(newStatus);
      expect(moved).not.toBe(task2);
    });

    it('should insert at the end if no existing tasks have the new status', () => {
      const tasks = [task1, task2, task3];
      const taskToMove = task1;
      const newStatus = 'Done';

      const result = service.moveTaskToColumn(tasks, taskToMove, newStatus);

      expect(result).toEqual([task2, task3, { ...task1, status: newStatus }]);
    });

    it('should insert after the last task with new status when multiple exist', () => {
      const tasks = [task1, task4, task2, task3];
      const taskToMove = task2;
      const newStatus = 'Done';

      const result = service.moveTaskToColumn(tasks, taskToMove, newStatus);

      expect(result).toEqual([task1, task4, { ...task2, status: newStatus }, task3]);
    });

    it('should add an unknown task with the new status instead of ignoring it', () => {
      const tasks = [task1, task2];
      const unknownTask: Task = { id: 99, title: 'X', description: '', status: 'To Do' };
      const newStatus = 'Done';

      const result = service.moveTaskToColumn(tasks, unknownTask, newStatus);

      // Original tasks remain, and the unknown task is appended with new status
      expect(result).toEqual([task1, task2, { ...unknownTask, status: newStatus }]);
      expect(result).not.toBe(tasks);
    });
  });

  describe('handleKeydown', () => {
    let columns: Column[];
    let currentTasks: Task[];

    beforeEach(() => {
      columns = [
        { name: 'Backlog', tasks: [task1, task2] },
        { name: 'In Progress', tasks: [task3] },
        { name: 'Done', tasks: [task4] },
      ];
      currentTasks = columns[0].tasks ?? [];
    });

    it('should return unchanged state for invalid column index (negative)', () => {
      const event = createMockKeyboardEvent('ArrowUp');
      const result = service.handleKeydown(event, task1, -1, 0, columns, currentTasks);
      expect(result.newTasks).toEqual(currentTasks);
      expect(result.taskMoved).toBe(false);
      expect(result.movedTask).toBeUndefined();
    });

    it('should return unchanged state for invalid column index (>= length)', () => {
      const event = createMockKeyboardEvent('ArrowDown');
      const result = service.handleKeydown(event, task1, columns.length, 0, columns, currentTasks);
      expect(result.newTasks).toEqual(currentTasks);
      expect(result.taskMoved).toBe(false);
    });

    it('should return unchanged state for invalid task index or mismatch', () => {
      const event = createMockKeyboardEvent('ArrowUp');
      // taskIndex out of bounds
      const result1 = service.handleKeydown(event, task1, 0, 5, columns, currentTasks);
      expect(result1.taskMoved).toBe(false);

      // task does not match the one at that index
      const result2 = service.handleKeydown(event, task3, 0, 0, columns, currentTasks);
      expect(result2.taskMoved).toBe(false);
    });

    it('should handle ArrowUp: move up when possible', () => {
      const event = createMockKeyboardEvent('ArrowUp');
      const spyPreventDefault = vi.spyOn(event, 'preventDefault');
      const result = service.handleKeydown(event, task2, 0, 1, columns, currentTasks);

      expect(spyPreventDefault).toHaveBeenCalled();
      expect(result.taskMoved).toBe(true);
      expect(result.newTasks).toEqual([task2, task1]);
      expect(result.movedTask).toBe(task2);
    });

    it('should handle ArrowUp: do nothing when already first', () => {
      const event = createMockKeyboardEvent('ArrowUp');
      const result = service.handleKeydown(event, task1, 0, 0, columns, currentTasks);

      expect(result.taskMoved).toBe(false);
      expect(result.newTasks).toEqual(currentTasks);
    });

    it('should handle ArrowDown: move down when possible', () => {
      const event = createMockKeyboardEvent('ArrowDown');
      const result = service.handleKeydown(event, task1, 0, 0, columns, currentTasks);

      expect(result.taskMoved).toBe(true);
      expect(result.newTasks).toEqual([task2, task1]);
      expect(result.movedTask).toBe(task1);
    });

    it('should handle ArrowDown: do nothing when already last', () => {
      const event = createMockKeyboardEvent('ArrowDown');
      const result = service.handleKeydown(event, task2, 0, 1, columns, currentTasks);

      expect(result.taskMoved).toBe(false);
      expect(result.newTasks).toEqual(currentTasks);
    });

    it('should handle ArrowLeft: move to previous column when not first column', () => {
      const event = createMockKeyboardEvent('ArrowLeft');
      // We are on column 1 (In Progress), task3 at index 0
      const currentTasksForCol1 = columns[1].tasks ?? [];
      const result = service.handleKeydown(event, task3, 1, 0, columns, currentTasksForCol1);

      expect(result.taskMoved).toBe(true);
      expect(result.movedTask).toBeDefined();
      expect(result.movedTask?.status).toBe('Backlog');
      // The task remains in the list but with updated status
      const movedInList = result.newTasks.find(t => t.id === task3.id);
      expect(movedInList).toBeDefined();
      expect(movedInList?.status).toBe('Backlog');
    });

    it('should handle ArrowLeft: do nothing when already first column', () => {
      const event = createMockKeyboardEvent('ArrowLeft');
      const result = service.handleKeydown(event, task1, 0, 0, columns, currentTasks);

      expect(result.taskMoved).toBe(false);
      expect(result.newTasks).toEqual(currentTasks);
    });

    it('should handle ArrowRight: move to next column when not last column', () => {
      const event = createMockKeyboardEvent('ArrowRight');
      // From column 0, move task1 to In Progress
      const result = service.handleKeydown(event, task1, 0, 0, columns, currentTasks);

      expect(result.taskMoved).toBe(true);
      expect(result.movedTask?.status).toBe('In Progress');
      const movedInList = result.newTasks.find(t => t.id === task1.id);
      expect(movedInList).toBeDefined();
      expect(movedInList?.status).toBe('In Progress');
    });

    it('should handle ArrowRight: do nothing when already last column', () => {
      const event = createMockKeyboardEvent('ArrowRight');
      const currentTasksForCol2 = columns[2].tasks ?? [];
      const result = service.handleKeydown(event, task4, 2, 0, columns, currentTasksForCol2);

      expect(result.taskMoved).toBe(false);
      expect(result.newTasks).toEqual(currentTasksForCol2);
    });

    it('should ignore unhandled keys and return unchanged state', () => {
      const event = createMockKeyboardEvent('Enter');
      const result = service.handleKeydown(event, task1, 0, 0, columns, currentTasks);

      expect(result.taskMoved).toBe(false);
      expect(result.newTasks).toEqual(currentTasks);
      expect(result.movedTask).toBeUndefined();
    });

    it('should handle column with undefined tasks without errors', () => {
      const event = createMockKeyboardEvent('ArrowDown');
      // Columna 0 sin tasks definido
      const columnsWithEmptyCol: Column[] = [
        { name: 'Empty' }, // tasks undefined
        { name: 'In Progress', tasks: [task3] },
        { name: 'Done', tasks: [task4] },
      ];
      // currentTasks para columna 0 es un array vacío
      const currentTasksEmpty: Task[] = [];

      const result = service.handleKeydown(event, task1, 0, 0, columnsWithEmptyCol, currentTasksEmpty);

      expect(result.taskMoved).toBe(false);
      expect(result.newTasks).toEqual(currentTasksEmpty);
      expect(result.movedTask).toBeUndefined();
    });
  });
});