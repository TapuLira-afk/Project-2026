import { inject, Injectable, signal } from '@angular/core';
import { Task } from '../models/task';
import { TASK_API } from '../../shared/tokens/tokens';

@Injectable({
  providedIn: 'root',
})
export class TaskManagementService {
  private readonly taskService = inject(TASK_API);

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
