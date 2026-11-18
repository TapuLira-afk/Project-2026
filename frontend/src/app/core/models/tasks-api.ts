import { Observable } from "rxjs";
import { Task } from "./task";

export interface TasksApi {
    getTasks(): Observable<Task[]>;
    getTask(id: number): Observable<Task>
    createTask(task: Task): Observable<Task>;
    updateTask(task: Task): Observable<Task>;
    deleteTask(task: Task): Observable<Task>;
}
