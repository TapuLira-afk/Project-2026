import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from './../../../environments/environment';
import { HistoryApi } from "../models/history-api";
import { TaskHistory } from '../models/task-history';

@Injectable({
    providedIn: 'root'
})
export class HistoryService implements HistoryApi {

    private readonly backendUrl = `${environment.apiUrl}/api/history`;
    private readonly http = inject(HttpClient);

    /**
     * Obtener todo el historial
     */
    getAllHistory(): Observable<TaskHistory[]> {
        return this.http.get<TaskHistory[]>(this.backendUrl);
    }

    /**
     * Crear historial sin tag
     * @param taskId ID de la tarea
     * @param action Tipo de acción (HistoryActionType)
     */
    createHistory(history: TaskHistory): Observable<TaskHistory> {
        return this.http.post<TaskHistory>(this.backendUrl, history);
    }

    /**
     * Eliminar todo el historial
     */
    deleteAllHistory(): Observable<void> {
        return this.http.delete<void>(this.backendUrl);
    }

    /**
     * Eliminar historial de una tarea específica
     * @param taskId ID de la tarea
     */
    deleteHistoryForTask(taskId: number): Observable<void> {
        return this.http.delete<void>(`${this.backendUrl}/task/${taskId}`);
    }

    /**
     * Eliminar un registro de historial por ID
     * @param id ID del historial
     */
    deleteHistory(id: number): Observable<void> {
        return this.http.delete<void>(`${this.backendUrl}/${id}`);
    }
}