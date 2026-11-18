import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotalTasksCounter } from './total-tasks-counter';
import { Task } from '../../models/task';
import { signal } from '@angular/core';
import { TaskManagementService } from '../../services/task-management-service';

describe('TotalTasksCounter (Integration)', () => {
  let component: TotalTasksCounter;
  let fixture: ComponentFixture<TotalTasksCounter>;
  let mockTaskMs: {
    istasks: ReturnType<typeof signal<Task[]>>;
  };

  const task1: Task = { id: 1, title: 'Task 1', description: '', status: 'To Do' };
  const task2: Task = { id: 2, title: 'Task 2', description: '', status: 'In Progress' };
  const task3: Task = { id: 3, title: 'Task 3', description: '', status: 'Done' };

  beforeEach(() => {
    mockTaskMs = {
      istasks: signal<Task[]>([]),
    };

    TestBed.configureTestingModule({
      imports: [TotalTasksCounter],
      providers: [
        { provide: TaskManagementService, useValue: mockTaskMs },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TotalTasksCounter);
    component = fixture.componentInstance;
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });

  it('should have an empty counter initially', () => {
    fixture.detectChanges();
    expect(component.countTaks()).toBe(0);
  });

  it('should reflect the number of tasks in the service', () => {
    mockTaskMs.istasks.set([task1, task2, task3]);
    fixture.detectChanges();

    expect(component.countTaks()).toBe(3);
  });

  it('should update the counter when tasks change', () => {
    mockTaskMs.istasks.set([task1]);
    fixture.detectChanges();
    expect(component.countTaks()).toBe(1);

    mockTaskMs.istasks.set([task1, task2]);
    fixture.detectChanges();
    expect(component.countTaks()).toBe(2);

    mockTaskMs.istasks.set([]);
    fixture.detectChanges();
    expect(component.countTaks()).toBe(0);
  });

  it('should accept text input and display it', () => {
    const testText = 'Total tasks';
    component.text = testText;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain(testText);
  });
});
