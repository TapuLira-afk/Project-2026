import { Observable } from "rxjs";

export interface TaskExportApi {
    exportAllTasks(): Observable<Blob>;
    exportTaskById(id: number): Observable<Blob>;
    exportTasksByStatus(status: string): Observable<Blob>;
    downloadFile(blob: Blob, filename: string): void;
}
