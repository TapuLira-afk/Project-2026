import { Observable } from "rxjs";
import { TaskHistory } from './task-history';

export interface HistoryApi {
    getAllHistory(): Observable<TaskHistory[]>,
    createHistory(history: TaskHistory): Observable<TaskHistory>,
    deleteAllHistory(): Observable<void>,
    deleteHistoryForTask(taskId: number): Observable<void>,
    deleteHistory(id: number): Observable<void>
}
