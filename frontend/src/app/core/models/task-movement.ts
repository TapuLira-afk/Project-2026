import { CdkDragDrop } from "@angular/cdk/drag-drop";
import { Task } from "./task";
import { Column } from "./column";

export interface TaskMovement {
    moveTask(event: CdkDragDrop<Task[]>): boolean;
    getNewStatusTask(task: Task, columns: Column[]): string | undefined;
    moveTaskWithinList(tasks: Task[], task: Task, direction: number): Task[];
    moveTaskToColumn(tasks: Task[], task: Task, newStatus: string): Task[];
    handleKeydown(
        event: KeyboardEvent,
        task: Task,
        colIndex: number,
        taskIndex: number,
        columns: Column[],
        currentTasks: Task[]
    ): { newTasks: Task[]; taskMoved: boolean; movedTask?: Task };
}

