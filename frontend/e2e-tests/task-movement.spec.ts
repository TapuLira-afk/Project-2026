import { test, expect } from '@playwright/test';
import { createTask, dragTaskToColumn } from './utils/task-helpers';

let sharedTaskId: string;

test.describe.serial('Task Movement', () => {
    test.beforeEach(async ({ page }) => {
        const responsePromise = page.waitForResponse(
            response => response.url().includes('/api/tasks') && response.status() === 200
        );
        await page.goto('/');
        await responsePromise;
    });

    test('Prepare task for movement', async ({ page }) => {
        sharedTaskId = await createTask(page, `mov${Date.now()}`);
    });

    test('Move task from To Do to In Progress', async ({ page }) => {
        if (!sharedTaskId) throw new Error('No se encontró el ID de la tarea');
        await dragTaskToColumn(page, sharedTaskId, 'To Do', 'In Progress');
    });

    test('Move task from In Progress to Done', async ({ page }) => {
        if (!sharedTaskId) throw new Error('No se encontró el ID de la tarea');
        await dragTaskToColumn(page, sharedTaskId, 'In Progress', 'Done');
    });
});