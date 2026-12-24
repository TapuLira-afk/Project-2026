import { computed, inject, Injectable, signal } from "@angular/core";
import { Task } from "../models/task";
import { TaskManagementService } from "./task-management-service";
import { TAG_API, TOAST_API } from "../../shared/tokens/tokens";
import { TagManagementApi } from "../models/tag-management-api";
import { HistoryManagementService } from "./history-management-service";
import { HISTORY_ACTIONS, TOAST_MESSAGES, buildErrorToastBody } from "../../shared/constants/constants";
import { Tag } from "../models/tag";
import { ToastInfo } from "../models/toast-info";

@Injectable({
    providedIn: 'root',
})
export class TagManagementService implements TagManagementApi {
    private readonly taskMs = inject(TaskManagementService);
    private readonly tagService = inject(TAG_API);
    private readonly historyMS = inject(HistoryManagementService);
    private readonly toastApi = inject(TOAST_API);


    isAddingTag = signal(false);
    /**
     * F3: aviso inline cuando se intenta añadir una etiqueta duplicada.
     * Conserva el valor del input y lo comunica con exactitud en vez de
     * limpiarlo en silencio (falsa confirmación de éxito).
     */
    duplicateTagWarning = signal<{ taskId: number; tagName: string } | null>(null);
    isActiveTags = computed(() => {
        return this.taskMs.istasks()
            .flatMap(t => t.tag ?? [])
            .filter(tag => tag != null);
    });

    TagPopoverShown(task: Task): void {
        if (!task?.id) return;
        setTimeout(() => {
            const input = document.getElementById('tag-input-' + task.id) as HTMLInputElement | null;
            input?.focus();
        });
    }

    /** F3: limpia el aviso de etiqueta duplicada (p. ej. al volver a teclear). */
    clearDuplicateTagWarning(): void {
        this.duplicateTagWarning.set(null);
    }

    addTagToTask(task: Task, input: HTMLInputElement): void {
        if (this.isAddingTag()) return;
        this.isAddingTag.set(true);

        const name = input.value.trim();
        if (!name) {
            this.isAddingTag.set(false);
            return;
        }

        // Nuevo intento de envío: se descarta el aviso anterior.
        this.duplicateTagWarning.set(null);

        const currentTask = this.taskMs.istasks().find(t => t.id === task.id);
        if (!currentTask) {
            this.isAddingTag.set(false);
            return;
        }

        // FILTRAR ELEMENTOS UNDEFINED ANTES DE ITERAR
        const currentTags = (currentTask.tag ?? []).filter(t => t != null);

        this.tagService.getOrCreateTag({ name }).subscribe({
            next: (tag) => {
                if (currentTags.some(t => t.name === tag.name)) {
                    // F3: no se traga el input en silencio: se conserva el
                    // valor y se informa con un mensaje inline (role=status).
                    this.duplicateTagWarning.set({ taskId: currentTask.id!, tagName: tag.name });
                    this.isAddingTag.set(false);
                    return;
                }

                const updatedTask = { ...currentTask, tag: [...currentTags, tag] };
                this.taskMs.updateTask(updatedTask);
                input.value = '';
                this.isAddingTag.set(false);

                const history = this.historyMS.historyBuilder(updatedTask, HISTORY_ACTIONS.ADD_TAG(tag.name));

                this.historyMS.addHistory(history);
            },
            error: (err) => {
                console.error('Error al crear etiqueta', err);
                this.isAddingTag.set(false);
                // F21: el fallo deja de ser solo console.error — toast con la
                // causa concreta (buildErrorToastBody) y «Reintentar» que
                // repite la operación con el mismo payload (patrón F11).
                const msg = TOAST_MESSAGES.ADD_TAG_ERROR;
                this.toastApi.show({
                    header: msg.header,
                    body: buildErrorToastBody(err, 'añadir la etiqueta'),
                    delay: msg.delay,
                    classname: msg.classname,
                    icon: msg.icon,
                    action: { label: 'Reintentar', run: () => this.addTagToTask(task, input) },
                });
            }
        });
    }

    removeTagFromTask(task: Task, tag: Tag) {
        if (!task.tag || !tag?.id) return;

        const updatedTags = task.tag.filter(t => t.id !== tag.id);
        const taskUpdated = { ...task, tag: updatedTags };

        // suppressToast: el toast específico «Etiqueta Eliminada» con
        // «Deshacer» sustituye al genérico «Tarea Actualizada».
        this.taskMs.updateTask(taskUpdated, { suppressToast: true });

        const history = this.historyMS.historyBuilder(taskUpdated, HISTORY_ACTIONS.DELETE_TAG(tag.name));

        this.historyMS.addHistory(history);

        const msg = TOAST_MESSAGES.DELETE_TAG;
        this.toastApi.show({
            header: msg.header,
            body: msg.bodyTemplate(taskUpdated, tag),
            delay: msg.delay,
            classname: msg.classname,
            icon: msg.icon,
            action: {
                label: 'Deshacer',
                run: () => this.undoRemoveTag(task.id!, tag),
            },
        });
    }

    /**
     * Re-añade la etiqueta eliminada usando la versión MÁS RECIENTE de la
     * tarea que hay en la señal (el borrado puede haber aumentado el
     * @Version). No duplica la etiqueta si el usuario ya la volvió a añadir
     * a mano y no hace nada si la tarea ya no existe.
     */
    private undoRemoveTag(taskId: number, tag: Tag) {
        const currentTask = this.taskMs.istasks().find(t => t.id === taskId);
        if (!currentTask) return;

        const currentTags = (currentTask.tag ?? []).filter(t => t != null);
        if (currentTags.some(t => t.id === tag.id || t.name === tag.name)) return;

        const restoredTask = { ...currentTask, tag: [...currentTags, tag] };
        this.taskMs.updateTask(restoredTask, { suppressToast: true });

        const history = this.historyMS.historyBuilder(restoredTask, HISTORY_ACTIONS.ADD_TAG(tag.name));
        this.historyMS.addHistory(history);

        const msg = TOAST_MESSAGES.RESTORE_TAG;
        this.toastApi.show({
            header: msg.header,
            body: msg.bodyTemplate(restoredTask, tag),
            delay: msg.delay,
            classname: msg.classname,
            icon: msg.icon,
        });
    }
}
