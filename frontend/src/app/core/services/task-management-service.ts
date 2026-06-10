import { inject, Injectable, signal } from '@angular/core';
import { Task } from '../models/task';
import { TasksServices } from './tasks-services';

@Injectable({
  providedIn: 'root',
})
export class TaskManagementService {
  private readonly taskService = inject(TasksServices);

  istasks = signal<Task[]>([]);

  createTask(task: Task) {
    this.taskService.createTask(task).subscribe({
      next: (response) => {
        console.log(response);
        this.istasks.update((tu) => [...tu, response]);
      },
      error: (err) => console.error(err),
    });
  }
}
