import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from '../models/task';

@Injectable({
  providedIn: 'root',
})
export class TasksServices {

  private readonly backendUrl = 'http://localhost:8080/api/tasks';

  private readonly http = inject(HttpClient);

  getTasks(): Observable<Task[]>{
    return this.http.get<Task[]>(this.backendUrl);
  }

}
