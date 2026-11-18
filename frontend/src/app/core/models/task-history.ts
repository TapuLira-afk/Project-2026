import { TaskSnapshot } from "./task-snapshot";

export interface TaskHistory {
    id?: number;
    taskId: number;
    action: string;
    actionDate: string;
    values: TaskSnapshot;
}