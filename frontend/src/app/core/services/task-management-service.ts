import { ChangeDetectorRef, inject, Injectable, signal } from '@angular/core';
import { Task } from '../models/task';
import { TasksServices } from './tasks-services';

@Injectable({
  providedIn: 'root',
})
export class TaskManagementService {
  private readonly taskService = inject(TasksServices);
  private readonly cdr = inject(ChangeDetectorRef);  

  istasks = signal<Task[]>([]);

  createTask(task: Task) {
    this.taskService.createTask(task).subscribe({
      next: (response) => {
        console.log(response);
        this.istasks.update((tu) => [...tu, response]);
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }
}
