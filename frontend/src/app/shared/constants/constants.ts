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

/**
 * F11: construye el mensaje de error concreto según el fallo recibido
 * (HttpErrorResponse de Angular o error de red), en vez del genérico
 * «Inténtalo de nuevo». `operation` describe la acción en infinitivo
 * (p. ej. «crear la tarea») y se conserva en el mensaje para mantener
 * el contexto.
 */
export function buildErrorToastBody(err: unknown, operation: string): string {
    const prefix = `No se ha podido ${operation}`;
    const asRecord = (err ?? {}) as Record<string, unknown>;
    const body = asRecord['error'] as Record<string, unknown> | undefined;
    const status = typeof asRecord['status'] === 'number'
        ? asRecord['status']
        : typeof body?.['status'] === 'number' ? body['status'] : undefined;

    // Sin status HTTP: fallo de red o de conexión (TypeError de fetch, etc.).
    if (status === undefined || status === 0) {
        return `${prefix}: no hay conexión con el servidor. Comprueba tu red e inténtalo de nuevo.`;
    }

    // 400/422 con errores de validación por campo: mostrar el detalle del backend.
    const fieldErrors = body?.['fieldErrors'] as Record<string, string> | undefined;
    if ((status === 400 || status === 422) && fieldErrors && Object.keys(fieldErrors).length > 0) {
        const detalle = Object.entries(fieldErrors)
            .map(([campo, mensaje]) => `${campo}: ${mensaje}`)
            .join('; ');
        return `${prefix}: los datos enviados no son válidos (${detalle}).`;
    }

    switch (status) {
        case 400:
        case 422:
            return `${prefix}: los datos enviados no son válidos.`;
        case 401:
            return `${prefix}: no has iniciado sesión correctamente.`;
        case 403:
            return `${prefix}: no tienes permisos para hacer esto.`;
        case 404:
            return `${prefix}: el recurso ya no existe.`;
        case 409:
            return `${prefix}: hay un conflicto con otro elemento.`;
        case 412:
            return `${prefix}: la información fue modificada por otro usuario. Actualiza la vista e inténtalo de nuevo.`;
        default:
            if (status >= 500) {
                return `${prefix}: el servidor ha fallado (${status}). Inténtalo más tarde.`;
            }
            return `${prefix}. Inténtalo de nuevo.`;
    }
}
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
        delay: 8000, // F11: tiempo para leer la causa y usar «Reintentar»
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
        delay: 8000, // F11: tiempo para leer la causa y usar «Reintentar»
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    UPDATE_TASK_ERROR: {
        header: 'Error',
        delay: 8000, // F11: tiempo para leer la causa y usar «Reintentar»
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    DELETE_TASK_ERROR: {
        header: 'Error',
        delay: 8000, // F11: tiempo para leer la causa y usar «Reintentar»
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    LOAD_TASKS_ERROR: {
        header: 'Error',
        delay: 8000, // F11: tiempo para leer la causa y usar «Reintentar»
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    REORDER_TASKS_ERROR: {
        header: 'Error',
        delay: 8000, // F11: tiempo para leer la causa y usar «Reintentar»
        classname: 'bg-danger bg-gradient text-white',
        icon: 'bi bi-exclamation-triangle'
    },
    // F21: el fallo al crear una etiqueta deja de ser solo console.error.
    ADD_TAG_ERROR: {
        header: 'Error',
        delay: 8000, // F11: tiempo para leer la causa y usar «Reintentar»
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