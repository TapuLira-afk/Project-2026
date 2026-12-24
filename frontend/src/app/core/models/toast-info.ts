export interface ToastInfo {
    header: string;
    body?: string;
    delay?: number;
    classname?: string;
    icon?: string;
    /** Acción opcional (p. ej. «Deshacer» tras borrar una tarea). */
    action?: { label: string; run: () => void };
}
