import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Task, ReorderItem } from '../models/task';
import { TasksApi } from '../models/tasks-api';
import { environment } from './../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TasksServices implements TasksApi {

  private readonly backendUrl = `${environment.apiUrl}/api/tasks`;
  private readonly http = inject(HttpClient);

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.backendUrl);
  }

  getTask(id: number): Observable<Task> {
    return this.http.get<Task>(`${this.backendUrl}/${id}`);
  }

  createTask(task: Task): Observable<Task> {
    return this.http.post<Task>(this.backendUrl, task);
  }

  updateTask(task: Task): Observable<Task> {
    const headers: any = {};
    if (task.version !== undefined && task.version !== null) {
      headers['If-Match'] = `"${task.version}"`;
    }
    return this.http.put<Task>(`${this.backendUrl}/${task.id}`, task, { headers });
  }

  deleteTask(task: Task): Observable<Task> {
    const headers: any = {};
    headers['If-Match'] = `"${task.version}"`;
    return this.http.delete<Task>(`${this.backendUrl}/${task.id}`, { headers });
  }

  restoreTask(id: number): Observable<Task> {
    return this.http.post<Task>(`${this.backendUrl}/${id}/restore`, {});
  }

  reorderTasks(items: ReorderItem[]): Observable<Task[]> {
    return this.http.post<Task[]>(`${this.backendUrl}/reorder`, items);
  }
}
