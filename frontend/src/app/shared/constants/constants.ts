import { Task } from "../../core/models/task";

export const TASK_STATUSES = ['To Do', 'In Progress', 'Done'];
export const MESSAGE_WARNING = ['Eliminar Tarea', '¿Estás seguro?', 'bi bi-exclamation-triangle-fill'];

export const COLUMN_HEADER_COLOR = ['--color-to-do', '--color-in-progress', '--color-done'];
export const SEARCH_TYPE = ['task', 'history'];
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
        bodyTemplate: (task: Task) => `La tarea con título ${task?.title} se ha creado correctamente.`,
        delay: 3000,
        classname: 'bg-success bg-gradient text-white',
        icon: 'bi bi-clipboard-check'

    },
    DELETE_TASK: {
        header: 'Tarea Eliminada',
        bodyTemplate: (task: Task) => `La tarea con título ${task?.title} se ha eliminado.`,
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-x-octagon'
    },
    UPDATE_TASK: {
        header: 'Tarea Actualizada',
        bodyTemplate: (task: Task) => `La tarea con título ${task?.title} se ha actualizado correctamente.`,
        delay: 3000,
        classname: 'bg-success bg-gradient text-white',
        icon: 'bi bi-clipboard-check'
    },
    MOVE_TASK: {
        header: 'Tarea Movida',
        bodyTemplate: (task?: Task) => task
            ? `La tarea "${task.title}" se ha movido correctamente.`
            : 'Las tareas se han movido correctamente.',
        delay: 3000,
        classname: 'bg-success bg-gradient text-white',
        icon: 'bi bi-arrows-move'
    },
    CREATE_TASK_ERROR: {
        header: 'Error',
        bodyTemplate: () => 'No se ha podido crear la tarea. Inténtalo de nuevo.',
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    UPDATE_TASK_ERROR: {
        header: 'Error',
        bodyTemplate: () => 'No se ha podido actualizar la tarea. Inténtalo de nuevo.',
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    DELETE_TASK_ERROR: {
        header: 'Error',
        bodyTemplate: () => 'No se ha podido eliminar la tarea. Inténtalo de nuevo.',
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    LOAD_TASKS_ERROR: {
        header: 'Error',
        bodyTemplate: () => 'No se han podido cargar las tareas. Inténtalo de nuevo.',
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    REORDER_TASKS_ERROR: {
        header: 'Error',
        bodyTemplate: () => 'No se han podido mover las tareas. Inténtalo de nuevo.',
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    }
};
export const HISTORY_ACTIONS = {
    CREATED: 'Created Task',
    UPDATED: 'Updated',
    DELETED: 'Deleted',
    ADD_TAG: (tag: string) => `Add Tag: ${tag}`,
    DELETE_TAG: (tag: string) => `Delete Tag: ${tag}`
};
export type SearchType = typeof SEARCH_TYPE[keyof typeof SEARCH_TYPE];