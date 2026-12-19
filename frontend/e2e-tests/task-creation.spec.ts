import { test, expect } from '@playwright/test';
import { openModal, createTask } from './utils/task-helpers';

let sharedTaskTitle: string;

test.describe.serial('Task Creation', () => {
    test.beforeEach(async ({ page }) => {
        const responsePromise = page.waitForResponse(
            response => response.url().includes('/api/tasks') && response.status() === 200
        );
        await page.goto('/');
        await responsePromise;
    });

    test('Create Task', async ({ page }) => {
        sharedTaskTitle = `Text${Date.now()}`;
        await createTask(page, sharedTaskTitle);
    });

    test('Search Task', async ({ page }) => {
        if (!sharedTaskTitle) {
            sharedTaskTitle = `Text${Date.now()}`;
            await createTask(page, sharedTaskTitle);
        }
        await page.locator('#searchInput').fill(sharedTaskTitle);
        await page.getByRole('button', { name: 'Buscar tareas' }).click();
        await expect(page.getByText(sharedTaskTitle).first()).toBeVisible();
    });

    test.describe('Task creation modal validations', () => {
        test('The Save changes button is disabled if the title is empty', async ({ page }) => {
            await openModal(page);
            await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeDisabled();
        });

        test('The Save changes button is enabled when filling in the title', async ({ page }) => {
            await openModal(page);
            const titleInput = page.locator('#title');
            await titleInput.fill('Título válido');
            await page.locator('#description').click();
            await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeEnabled({ timeout: 10000 });
        });

        test('Displays error if title is empty and field is touched', async ({ page }) => {
            await openModal(page);
            await page.locator('#title').focus();
            await page.locator('#description').click();
            await expect(page.getByText('El título es obligatorio.', { exact: true })).toBeVisible({ timeout: 10000 });
        });

        test('The Save changes button remains disabled if the title exceeds 20 characters', async ({ page }) => {
            await openModal(page);
            const titleInput = page.locator('#title');
            await titleInput.fill('a'.repeat(21));
            await titleInput.blur();
            await expect(titleInput).toHaveAttribute('aria-invalid', 'true', { timeout: 10000 });
            await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeDisabled({ timeout: 10000 });
        });

        test('Close modal with the Close button', async ({ page }) => {
            await openModal(page);
            await page.getByRole('button', { name: 'Cerrar sin guardar' }).click();
            await expect(page.getByRole('dialog', { name: 'Crear nueva tarea' })).toBeHidden({ timeout: 10000 });
        });

        test('Close modal with the close button (X)', async ({ page }) => {
            await openModal(page);
            await page.getByLabel('Cerrar modal').click();
            await expect(page.getByRole('dialog', { name: 'Crear nueva tarea' })).toBeHidden({ timeout: 10000 });
        });

        test('The modal does not close if clicked outside (default behavior)', async ({ page }) => {
            await openModal(page);
            const backdrop = page.locator('.modal-backdrop');
            if (await backdrop.isVisible()) {
                await backdrop.click();
                await expect(page.getByRole('dialog', { name: 'Crear nueva tarea' })).toBeVisible();
            } else {
                // La modal no siempre renderiza un backdrop visible; si no existe, la prueba no aplica.
                test.skip(true, 'No hay backdrop visible, test no aplicable');
            }
        });

        // --- Tests específicos para fecha límite ---

        test('dueDate input has a min attribute (not empty)', async ({ page }) => {
            await openModal(page);
            const dueDateInput = page.locator('#dueDate');
            await expect(dueDateInput).toHaveAttribute('min', /./);
        });

        test('Displays error if dueDate is in the past', async ({ page }) => {
            await openModal(page);
            // Título válido para que solo falle la fecha
            await page.locator('#title').fill('Tarea con fecha');
            await page.locator('#title').blur();

            const pastDate = new Date();
            pastDate.setDate(pastDate.getDate() - 1);
            const formatted = pastDate.toISOString().split('T')[0];
            await page.locator('#dueDate').fill(formatted);
            await page.locator('#dueDate').blur();

            await expect(page.getByText('La fecha no puede ser anterior a hoy.')).toBeVisible({ timeout: 10000 });
        });

        test('Save button is enabled with a valid future dueDate', async ({ page }) => {
            await openModal(page);
            await page.locator('#title').fill('Tarea futura');
            await page.locator('#title').blur();

            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 1);
            const formatted = futureDate.toISOString().split('T')[0];
            await page.locator('#dueDate').fill(formatted);
            await page.locator('#dueDate').blur();

            await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeEnabled({ timeout: 10000 });
        });

        test('Save button is enabled without dueDate (optional field)', async ({ page }) => {
            await openModal(page);
            await page.locator('#title').fill('Tarea sin fecha');
            await page.locator('#title').blur();
            await expect(page.getByRole('button', { name: /Guardar cambios/ })).toBeEnabled({ timeout: 10000 });
        });

        test('Create task with dueDate stores the date in the backend', async ({ page, request }) => {
            // Usamos la API para verificar que la fecha se guardó correctamente
            const title = `due${Date.now()}`;
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 2);
            const formatted = futureDate.toISOString().split('T')[0];

            await openModal(page);
            await page.locator('#title').fill(title);
            await page.locator('#title').blur();
            await page.locator('#description').fill('Tarea con fecha');
            await page.locator('#dueDate').fill(formatted);
            const saveButton = page.getByRole('button', { name: /Guardar cambios/ });
            await expect(saveButton).toBeEnabled();
            await saveButton.click();

            // Esperar a que la tarea aparezca
            const listaToDo = page.getByRole('list', { name: 'Tareas en To Do' });
            const tarea = listaToDo.getByRole('listitem', { name: `Tarea: ${title}` });
            await expect(tarea).toBeVisible();

            // Obtener el ID de la tarea desde la interfaz
            const taskId = await tarea.getAttribute('id');
            expect(taskId).not.toBeNull();

            // Consultar la API para verificar el dueDate
            const response = await request.get(`/api/tasks/${taskId}`);
            expect(response.ok()).toBeTruthy();
            const taskData = await response.json();
            expect(taskData.dueDate).toBe(formatted);
        });
    });
});