import { Tag } from "./tag";

export interface Task {
    id?: number,
    title: string,
    description?: string,
    status: string,
    version?: number,
    tag?: Tag[],
    dueDate?: string;
    position?: number;
}

export interface ReorderItem {
    id: number,
    position: number,
    status: string
}
