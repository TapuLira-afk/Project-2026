import { describe, test, expect } from 'vitest';
import { TasksServices } from './tasks-services';
import { Task } from '../models/task';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { Matchers, Pact, SpecificationVersion } from '@pact-foundation/pact';
import path from 'path';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

const { like } = Matchers;

const provider = new Pact({
    consumer: 'app-angular',
    provider: 'api-spring-boot',
    spec: SpecificationVersion.SPECIFICATION_VERSION_V4,
    logLevel: 'debug',
    dir: path.resolve(process.cwd(), 'pacts'),
});

describe('TasksService Pact', () => {
    beforeAll(() => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                TasksServices,
            ],
        });
    });

    afterEach(() => {
        TestBed.resetTestingModule();
    });

    test('should get the to-do list', async () => {
        const expectedTasks: Task[] = [
            { id: 1, title: 'Example1', description: '', status: 'Done' },
            { id: 2, title: 'Example2', description: '', status: 'To Do' },
            { id: 3, title: 'Example3', description: '', status: 'In Progress' },
        ];

        await provider
            .addInteraction()
            .given('there are tasks')
            .uponReceiving('request to obtain the task list')
            .withRequest('GET', '/api/tasks')
            .willRespondWith(200, (builder) => {
                builder.headers({ 'Content-Type': 'application/json' });
                builder.jsonBody(expectedTasks);
            })
            .executeTest(async (mockserver) => {
                const taskService = TestBed.inject(TasksServices);
                (taskService as any).backendUrl = mockserver.url + '/api/tasks';

                const tasks = await firstValueFrom(taskService.getTasks());
                expect(Array.isArray(tasks)).toBe(true);
                expect(tasks).toEqual(expectedTasks);
            });
    });

    test('should create a note', async () => {
        const taskCreated: Task = {
            title: 'Example10',
            description: '',
            status: 'Done',
        };

        await provider
            .addInteraction()
            .given('system ready to create')
            .uponReceiving('create note')
            .withRequest('POST', '/api/tasks', (builder) => {
                builder.headers({ 'Content-Type': 'application/json' });
                builder.jsonBody(like(taskCreated));
            })
            .willRespondWith(201, (builder) => {
                builder.headers({ 'Content-Type': 'application/json' });
                builder.jsonBody(like({ id: like(1), ...taskCreated }));
            })
            .executeTest(async (mockserver) => {
                const taskService = TestBed.inject(TasksServices);
                (taskService as any).backendUrl = mockserver.url + '/api/tasks';

                const task = await firstValueFrom(taskService.createTask(taskCreated));
                expect(task).not.toBeNull();
                expect(task.id).toBeDefined();
                expect(task.status).toEqual(taskCreated.status);
                expect(task.title).toEqual(taskCreated.title);
            });
    });

    test('should update task', async () => {
        const taskUpdated: Task = {
            id: 1,
            title: 'Example10',
            description: '',
            status: 'Done',
        };

        await provider
            .addInteraction()
            .given('system ready to update')
            .uponReceiving('update note')
            .withRequest('PUT', `/api/tasks/${taskUpdated.id}`, (builder) => {
                builder.headers({ 'Content-Type': 'application/json' });
                builder.jsonBody(like(taskUpdated));
            })
            .willRespondWith(200, (builder) => {
                builder.headers({ 'Content-Type': 'application/json' });
                builder.jsonBody(like(taskUpdated));
            })
            .executeTest(async (mockserver) => {
                const taskService = TestBed.inject(TasksServices);
                (taskService as any).backendUrl = mockserver.url + '/api/tasks';

                const task = await firstValueFrom(taskService.updateTask(taskUpdated));
                expect(task).not.toBeNull();
                expect(task).toEqual(taskUpdated);
            });
    });

    test('should delete task', async () => {
        const taskToDelete: Task = {
            id: 1,
            title: 'Example1',
            description: '',
            status: 'Done',
            version: 1,
        };

        await provider
            .addInteraction()
            .given('system ready to delete')
            .uponReceiving('delete note')
            .withRequest('DELETE', `/api/tasks/${taskToDelete.id}`, (builder) => {
                builder.headers({ 'If-Match': `"${taskToDelete.version}"` });
            })
            .willRespondWith(204)
            .executeTest(async (mockserver) => {
                const taskService = TestBed.inject(TasksServices);
                (taskService as any).backendUrl = mockserver.url + '/api/tasks';

                // Usar lastValueFrom con defaultValue null para respuestas sin cuerpo
                const result = await lastValueFrom(
                    taskService.deleteTask(taskToDelete),
                    { defaultValue: null }
                );
                expect(result).toBeNull();
            });
    });
});