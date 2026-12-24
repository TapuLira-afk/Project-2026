import { Task } from "../../core/models/task";
import { Tag } from "../../core/models/tag";

export const TASK_STATUSES = ['To Do', 'In Progress', 'Done'];
// Etiquetas en español para mostrar al usuario; las claves EN se mantienen para el backend.
export const TASK_STATUS_LABELS: Record<string, string> = {
    'To Do': 'Por hacer',
    'In Progress': 'En progreso',
    'Done': 'Hecho'
};
export const MESSAGE_WARNING = {
    title: 'Eliminar Tarea',
    icon: 'bi bi-exclamation-triangle-fill',
    description: (taskTitle: string) =>
        `¿Estás seguro de que quieres eliminar la tarea "${taskTitle}"? Podrás deshacerlo desde el aviso.`,
};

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
        delay: 8000, // ventana para «Deshacer» (F1)
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-x-octagon'
    },
    RESTORE_TASK: {
        header: 'Tarea Restaurada',
        bodyTemplate: (task: Task) => `La tarea con título ${task?.title} se ha restaurado.`,
        delay: 3000,
        classname: 'bg-success bg-gradient text-white',
        icon: 'bi bi-arrow-counterclockwise'
    },
    RESTORE_TASK_ERROR: {
        header: 'Error',
        bodyTemplate: () => 'No se ha podido restaurar la tarea. Inténtalo de nuevo.',
        delay: 3000,
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    DELETE_TAG: {
        header: 'Etiqueta Eliminada',
        bodyTemplate: (task: Task, tag: Tag) =>
            `La etiqueta «${tag?.name}» se ha quitado de «${task?.title}».`,
        delay: 8000, // ventana para «Deshacer» (F2)
        classname: 'bg-secondary bg-gradient text-white',
        icon: 'bi bi-tag-slash'
    },
    RESTORE_TAG: {
        header: 'Etiqueta Restaurada',
        bodyTemplate: (task: Task, tag: Tag) =>
            `La etiqueta «${tag?.name}» se ha restaurado en «${task?.title}».`,
        delay: 3000,
        classname: 'bg-success bg-gradient text-white',
        icon: 'bi bi-tag-fill'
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
    RESTORED: 'Restored',
    ADD_TAG: (tag: string) => `Add Tag: ${tag}`,
    DELETE_TAG: (tag: string) => `Delete Tag: ${tag}`
};
// Etiquetas en español para mostrar al usuario; los valores se persisten y filtran en EN.
export const HISTORY_ACTION_LABELS: Record<string, string> = {
    'Created Task': 'Tarea creada',
    'Updated': 'Actualizada',
    'Deleted': 'Eliminada',
    'Restored': 'Restaurada',
    'Add Tag': 'Etiqueta añadida',
    'Delete Tag': 'Etiqueta eliminada'
};
export type SearchType = typeof SEARCH_TYPE[keyof typeof SEARCH_TYPE];