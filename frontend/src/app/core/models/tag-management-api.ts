import { Signal } from "@angular/core";
import { Task } from "./task";
import { Tag } from "./tag";

export interface TagManagementApi {
    isAddingTag: Signal<boolean>;
    /** F3: aviso inline de etiqueta duplicada (taskId + nombre). */
    duplicateTagWarning: Signal<{ taskId: number; tagName: string } | null>;
    isActiveTags: Signal<Tag[]>;
    TagPopoverShown(task: Task): void;
    addTagToTask(task: Task, input: HTMLInputElement): void;
    removeTagFromTask(task: Task, tag: Tag): void;
    clearDuplicateTagWarning(): void;
}
