// task-snapshot.interface.ts
export interface TaskSnapshot {
    id: number;
    title: string;
    description: string | null;
    version: number;
    status: string;
    dueDate: string | null;
    tags: string[]
};
