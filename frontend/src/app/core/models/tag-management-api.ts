import { Signal } from "@angular/core";
import { Task } from "./task";
import { Tag } from "./tag";

export interface TagManagementApi {
    isAddingTag: Signal<boolean>;
    isActiveTags: Signal<Tag[]>;
    TagPopoverShown(task: Task): void;
    addTagToTask(task: Task, input: HTMLInputElement): void;
    removeTagFromTask(task: Task, tag: Tag): void;
}
