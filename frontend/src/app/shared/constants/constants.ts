import { Task } from "../../core/models/task";

export const TASK_STATUSES = ['To Do', 'In Progress', 'Done'] as const;
export const MESSAGE_WARNING = ['Eliminar Tarea', '¿Estás seguro?', 'bi bi-exclamation-triangle-fill'] as const;
export const TASK_URL = '/api/tasks' as const;
export const TAG_URL = ['/api/tags', '/api/tags/get-or-create'] as const;
export const HISTORY_URL = ['/api/history', '/api/history/with-tag', '/with-tag/task'] as const;
export const TASK_EXPORT_URL = ['/api/tasks/export', '/api/tasks/export/all', '/api/tasks/export/status'] as const;
export const COLUMN_HEADER_COLOR = ['--color-to-do', '--color-in-progress', '--color-done'] as const;
export const SEARCH_TYPE = ['task', 'history'] as const;
export const TOAST_MESSAGES = {
    DELETE_TASKS: {
        header: 'Tareas Eliminadas',
        bodyTemplate: (count: number) => `${count} tarea${count > 1 ? 's' : ''} eliminada${count > 1 ? 's' : ''} correctamente`,
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-x-octagon'
    },
    CREATE_TASK: {
        header: 'Tarea Creada',
        bodyTemplate: (task: Task | null | undefined) => `La tarea con título ${task?.title} se ha creado correctamente.`,
        delay: 3000,
        classname: 'bg-success bg-gradient text-white',
        icon: 'bi bi-clipboard-check'

    },
    DELETE_TASK: {
        header: 'Tarea Eliminada',
        bodyTemplate: (task: Task | null | undefined) => `La tarea con título ${task?.title} se ha eliminado.`,
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-x-octagon'
    }
} as const;
export const HISTORY_ACTIONS = {
    CREATED: 'Created Task',
    UPDATED: 'Updated',
    DELETED: 'Deleted',
    ADD_TAG: (tag: string) => `Add Tag: ${tag}`,
    DELETE_TAG: (tag: string) => `Delete Tag: ${tag}`
} as const;
export type HistoryAction = typeof HISTORY_ACTIONS[keyof typeof HISTORY_ACTIONS];
export type SearchType = typeof SEARCH_TYPE[keyof typeof SEARCH_TYPE];