import { TaskMovementService } from './task-movement-service';
import { describe, it, expect, beforeEach } from 'vitest';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { Task } from '../models/task';
import { Column } from '../models/column';
import { TestBed } from '@angular/core/testing';
import { ReorderItem } from '../models/task';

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

  const createMockTasks = (): Task[] => [
    { id: 1, title: 'Task 1', status: 'To Do', position: 0 },
    { id: 2, title: 'Task 2', status: 'To Do', position: 1 },
    { id: 3, title: 'Task 3', status: 'To Do', position: 2 }
  ];

  const createMockColumns = (): Column[] => [
    { name: 'To Do', tasks: createMockTasks() },
    { name: 'In Progress', tasks: [{ id: 4, title: 'Task 4', status: 'In Progress', position: 0 }] },
    { name: 'Done', tasks: [] }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TaskMovementService]
    });
    service = TestBed.inject(TaskMovementService);
  });

  describe('moveTask (drag & drop)', () => {
    it('should return a reorder plan for a cross-container move', () => {
      const previousTasks = createMockTasks();
      const containerTasks = [{ id: 4, title: 'Task 4', status: 'In Progress', position: 0 }];
      const event = createMockDragDropEvent(previousTasks, containerTasks, 0, 1, false);

      const plan = service.moveTask(event);

      expect(plan.length).toBeGreaterThan(0);
      // El plan incluye las tareas de ambos contenedores afectados
      const ids = plan.map(i => i.id);
      expect(ids).toContain(1);
      expect(ids).toContain(4);
      // position refleja el índice dentro de cada contenedor
      expect(plan.find(i => i.id === 4)?.position).toBe(1);
      expect(plan.find(i => i.id === 1)?.position).toBe(1);
    });

    it('should re-sequence positions on the task objects themselves', () => {
      const previousTasks = createMockTasks();
      const containerTasks = [{ id: 4, title: 'Task 4', status: 'In Progress', position: 0 }];
      const event = createMockDragDropEvent(previousTasks, containerTasks, 0, 1, false);

      service.moveTask(event);

      expect(previousTasks[0].position).toBe(1); // Task 1 ahora ocupa el hueco
      expect(previousTasks[1].position).toBe(0);
      expect(containerTasks[1].position).toBe(1); // la movida
    });

    it('should return a reorder plan for a within-container move', () => {
      const tasks = createMockTasks();
      const event = createMockDragDropEvent(tasks, tasks, 0, 2, true);

      const plan = service.moveTask(event);

      // Re-secuenciar SIEMPRE produce un plan: incluso reordenar dentro de
      // la misma columna cambia las posiciones relativas de las tareas
      expect(plan.length).toBeGreaterThan(0);
      expect(plan.every(i => i.status === 'To Do')).toBe(true);
    });

    it('should handle single item move', () => {
      const previousTasks = createMockTasks();
      const containerTasks = [{ id: 4, title: 'Task 4', status: 'In Progress', position: 0 }];
      const event = createMockDragDropEvent(previousTasks, containerTasks, 0, 0, false);

      const plan = service.moveTask(event);

      expect(plan.length).toBeGreaterThan(0);
      expect(previousTasks.length).toBe(2);
      expect(containerTasks.length).toBe(2);
    });

    it('should handle moving to empty container', () => {
      const previousTasks = createMockTasks();
      const containerTasks: Task[] = [];
      const event = createMockDragDropEvent(previousTasks, containerTasks, 1, 0, false);

      const plan = service.moveTask(event);

      expect(plan.length).toBeGreaterThan(0);
      expect(previousTasks.length).toBe(2);
      expect(containerTasks.length).toBe(1);
    });
  });

  describe('getNewStatusTask', () => {
    it('should return correct status when task exists', () => {
      const columns = createMockColumns();
      const task = columns[0].tasks[0];

      const result = service.getNewStatusTask(task, columns);

      expect(result).toBe('To Do');
    });

    it('should return undefined when task not found', () => {
      const columns = createMockColumns();
      const orphanTask = { id: 99, title: 'Orphan', status: 'To Do', position: 0 };

      const result = service.getNewStatusTask(orphanTask, columns);

      expect(result).toBeUndefined();
    });

    it('should handle empty columns', () => {
      const task = createMockTasks()[0];
      const result = service.getNewStatusTask(task, []);

      expect(result).toBeUndefined();
    });
  });

  describe('moveTaskWithinList', () => {
    it('should move task down', () => {
      const tasks = createMockTasks();
      const task = tasks[0];

      const result = service.moveTaskWithinList(tasks, task, 1);

      expect(result[0].title).toBe('Task 2');
      expect(result[1].title).toBe('Task 1');
    });

    it('should move task up', () => {
      const result = service.moveTaskWithinList(createMockTasks(), createMockTasks()[1], -1);

      expect(result[0].title).toBe('Task 1');
      expect(result[1].title).toBe('Task 2');
    });

    it('should not move task past first position', () => {
      const tasks = createMockTasks();

      const result = service.moveTaskWithinList(tasks, tasks[0], -1);

      expect(result[0].title).toBe('Task 1');
    });

    it('should not move task past last position', () => {
      const tasks = createMockTasks();

      const result = service.moveTaskWithinList(tasks, tasks[2], 1);

      expect(result[2].title).toBe('Task 3');
    });

    it('should not modify original array', () => {
      const tasks = createMockTasks();
      const originalTitles = tasks.map(t => t.title);

      service.moveTaskWithinList(tasks, tasks[0], 1);

      expect(tasks.map(t => t.title)).toEqual(originalTitles);
    });
  });

  describe('handleKeydown', () => {
    const currentTasks = () => createMockTasks();
    const columnsWithSecond = () => createMockColumns();

    it('should move task up with ArrowUp and return plan', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('ArrowUp');

      const result = service.handleKeydown(event, tasks[1], 0, 1, columnsWithSecond(), tasks);

      expect(result).not.toBeNull();
      expect(result!.taskMoved).toBe(true);
      expect(result!.newTasks.length).toBe(3);
      expect(result!.plan.length).toBeGreaterThan(0);
    });

    it('should move task down with ArrowDown and return plan', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('ArrowDown');

      const result = service.handleKeydown(event, tasks[0], 0, 0, columnsWithSecond(), tasks);

      expect(result!.taskMoved).toBe(true);
      expect(result!.plan.length).toBeGreaterThan(0);
    });

    it('should move task to previous column with ArrowLeft and update status', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('ArrowLeft');

      const result = service.handleKeydown(event, tasks[0], 1, 0, columnsWithSecond(), tasks);

      expect(result!.taskMoved).toBe(true);
      expect(result!.movedTask?.status).toBe('To Do');
    });

    it('should move task to next column with ArrowRight and update status', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('ArrowRight');

      const result = service.handleKeydown(event, tasks[0], 0, 0, columnsWithSecond(), tasks);

      expect(result!.taskMoved).toBe(true);
      expect(result!.movedTask?.status).toBe('In Progress');
    });

    it('should return taskMoved false for other keys', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('Enter');

      const result = service.handleKeydown(event, tasks[0], 0, 0, columnsWithSecond(), tasks);

      expect(result!.taskMoved).toBe(false);
      expect(result!.newTasks).toBe(tasks);
    });

    it('should return taskMoved false for invalid column index', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('ArrowUp');

      const result = service.handleKeydown(event, tasks[0], 9, 0, columnsWithSecond(), tasks);

      expect(result!.taskMoved).toBe(false);
    });

    it('should re-sequence even when the task cannot move further (ArrowUp at top)', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('ArrowUp');

      const result = service.handleKeydown(event, tasks[0], 0, 0, columnsWithSecond(), tasks);

      // El gesto se ejecuta y devuelve plan de re-secuenciación:
      // el mismo-orden ya no es no-op
      expect(result!.taskMoved).toBe(false);
      expect(result!.plan.length).toBe(tasks.length);
    });

    it('should return movedTask undefined when task is not in the expected index', () => {
      const tasks = currentTasks();
      const event = createMockKeyboardEvent('ArrowUp');

      const result = service.handleKeydown(event, tasks[0], 1, 0, columnsWithSecond(), tasks);

      // La tarea (Task 1, 'To Do') no está en la columna 1 ('In Progress')
      expect(result!.taskMoved).toBe(false);
    });
  });
});
