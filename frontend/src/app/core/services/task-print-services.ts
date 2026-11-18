import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TASK_EXPORT_URL } from '../../shared/constants/constants';
import { TaskExportApi } from '../models/task-export-api';

@Injectable({
    providedIn: 'root'
})
export class TaskExportService implements TaskExportApi {

    constructor(private http: HttpClient) { }

    /**
     * Exporta todas las tareas a un archivo CSV.
     * @returns Observable que emite un Blob con el contenido del CSV.
     */
    exportAllTasks(): Observable<Blob> {
        return this.http.get(TASK_EXPORT_URL[1], { responseType: 'blob' });
    }

    /**
     * Exporta una tarea específica por su ID.
     * @param id Identificador de la tarea.
     * @returns Observable que emite un Blob con el contenido del CSV.
     */
    exportTaskById(id: number): Observable<Blob> {
        return this.http.get(TASK_EXPORT_URL[0], { responseType: 'blob' });
    }

    /**
     * Exporta las tareas que coinciden con el estado indicado.
     * @param status Estado de las tareas (por ejemplo: 'PENDING', 'COMPLETED').
     * @returns Observable que emite un Blob con el contenido del CSV.
     */
    exportTasksByStatus(status: string): Observable<Blob> {
        const params = new HttpParams().set('status', status);
        return this.http.get(TASK_EXPORT_URL[2], { params, responseType: 'blob' });
    }

    /**
     * Descarga un Blob como archivo en el navegador.
     * @param blob Datos binarios del archivo.
     * @param filename Nombre que tendrá el archivo descargado.
     */
    downloadFile(blob: Blob, filename: string): void {
        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        window.URL.revokeObjectURL(url);
    }
}