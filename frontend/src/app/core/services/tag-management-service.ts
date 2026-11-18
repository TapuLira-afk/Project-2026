import { computed, inject, Injectable, signal } from "@angular/core";
import { Task } from "../models/task";
import { TaskManagementService } from "./task-management-service";
import { TAG_API } from "../../shared/tokens/tokens";
import { TagManagementApi } from "../models/tag-management-api";
import { HistoryManagementService } from "./history-management-service";
import { HISTORY_ACTIONS } from "../../shared/constants/constants";
import { Tag } from "../models/tag";

@Injectable({
    providedIn: 'root',
})
export class TagManagementService implements TagManagementApi {
    private readonly taskMs = inject(TaskManagementService);
    private readonly tagService = inject(TAG_API);
    private readonly historyMS = inject(HistoryManagementService);


    isAddingTag = signal(false);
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

    addTagToTask(task: Task, input: HTMLInputElement): void {
        if (this.isAddingTag()) return;
        this.isAddingTag.set(true);

        const name = input.value.trim();
        if (!name) {
            this.isAddingTag.set(false);
            return;
        }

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
                    input.value = '';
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
            }
        });
    }

    removeTagFromTask(task: Task, tag: Tag) {
        if (!task.tag || !tag?.id) return;

        const updatedTags = task.tag.filter(t => t.id !== tag.id);
        const taskUpdated = { ...task, tag: updatedTags };

        this.taskMs.updateTask(taskUpdated);

        const history = this.historyMS.historyBuilder(taskUpdated, HISTORY_ACTIONS.DELETE_TAG(tag.name));

        this.historyMS.addHistory(history);
    }
}
