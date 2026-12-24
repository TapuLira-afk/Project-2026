import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TasksServices } from './tasks-services';
import { Task } from '../models/task';
import { environment } from './../../../environments/environment';
import { provideHttpClient } from '@angular/common/http';

describe('TasksServices (Integración)', () => {
  let service: TasksServices;
  let httpMock: HttpTestingController;

  const backendUrl = `${environment.apiUrl}/api/tasks`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(TasksServices);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ─── GET /tasks ────────────────────────────────────
  it('should retrieve all tasks', () => {
    const mockTasks: Task[] = [
      { id: 1, description: 'example1', title: 'task1', status: 'Done' },
      { id: 2, description: 'example2', title: 'task2', status: 'In Progress' },
      { id: 3, description: 'example3', title: 'task3', status: 'To Do' },
    ];
    let result: Task[] | undefined;

    service.getTasks().subscribe(data => result = data);

    const req = httpMock.expectOne(backendUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);

    expect(result).toEqual(mockTasks);
  });

  // ─── GET /tasks/:id ────────────────────────────────
  it('should retrieve a single task by id', () => {
    const taskId = 1;
    const mockTask: Task = { id: taskId, title: 'Task 1', description: 'desc', status: 'Done' };
    let result: Task | undefined;

    service.getTask(taskId).subscribe(data => result = data);

    const req = httpMock.expectOne(`${backendUrl}/${taskId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockTask);

    expect(result).toEqual(mockTask);
  });

  // ─── POST /tasks ────────────────────────────────────
  it('should create a task', () => {
    const newTask: Task = { id: 1, title: 'task1', description: 'description', status: 'Done' };
    let result: Task | undefined;

    service.createTask(newTask).subscribe(data => result = data);

    const req = httpMock.expectOne(backendUrl);
    expect(req.request.method).toBe('POST');
    req.flush(newTask);

    expect(result).toEqual(newTask);
  });

  // ─── PUT /tasks/:id ────────────────────────────────
  it('should update a task without version (no If-Match header)', () => {
    const task: Task = { id: 1, title: 'Updated', description: 'desc', status: 'Done' };
    let result: Task | undefined;

    service.updateTask(task).subscribe(data => result = data);

    const req = httpMock.expectOne(`${backendUrl}/${task.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.headers.has('If-Match')).toBe(false);
    req.flush(task);

    expect(result).toEqual(task);
  });

  it('should update a task with version and send If-Match header', () => {
    const task: Task = { id: 1, title: 'Updated', description: 'desc', status: 'Done', version: 5 };
    let result: Task | undefined;

    service.updateTask(task).subscribe(data => result = data);

    const req = httpMock.expectOne(`${backendUrl}/${task.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.headers.get('If-Match')).toBe(`"${task.version}"`);
    req.flush(task);

    expect(result).toEqual(task);
  });

  // ─── DELETE /tasks/:id ─────────────────────────────
  it('should delete a task and send If-Match header', () => {
    const task: Task = { id: 1, title: 'Task', description: 'desc', status: 'Done', version: 0 };
    let completed = false;

    service.deleteTask(task).subscribe({
      complete: () => completed = true
    });

    const req = httpMock.expectOne(`${backendUrl}/${task.id}`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('If-Match')).toBe(`"${task.version}"`);
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completed).toBe(true);
  });

  it('should handle 404 when deleting non-existent task', () => {
    const task: Task = { id: 1, title: 'Task', description: 'desc', status: 'Done', version: 0 };
    let errorResponse: any;

    service.deleteTask(task).subscribe({
      next: () => { throw new Error('Expected error, but got data'); },
      error: err => errorResponse = err
    });

    const req = httpMock.expectOne(`${backendUrl}/${task.id}`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('If-Match')).toBe(`"${task.version}"`);
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });

    expect(errorResponse.status).toBe(404);
    expect(errorResponse.statusText).toBe('Not Found');
  });

  // ─── POST /tasks/:id/restore (F1: deshacer borrado) ─────────────────────────────
  it('should restore a deleted task via POST /tasks/:id/restore', () => {
    const restored: Task = { id: 1, title: 'Task', description: 'desc', status: 'Done', version: 2 };
    let result: Task | undefined;

    service.restoreTask(1).subscribe(data => result = data);

    const req = httpMock.expectOne(`${backendUrl}/1/restore`);
    expect(req.request.method).toBe('POST');
    req.flush(restored);

    expect(result).toEqual(restored);
  });
});