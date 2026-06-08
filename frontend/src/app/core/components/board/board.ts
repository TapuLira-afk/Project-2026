import { ChangeDetectorRef, Component, computed, inject, OnInit, signal } from '@angular/core';
import { TasksServices } from '../../services/tasks-services';
import { TASK_STATUSES } from '../../../shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CreateTask } from '../create-task/create-task';
import { Task } from '../../models/task';
@Component({
  selector: 'app-board',
  imports: [],
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board implements OnInit {
  private readonly taskService = inject(TasksServices);
  private readonly modalServicce = inject(NgbModal);
  private readonly cdr = inject(ChangeDetectorRef);

  tasks = signal<Task[]>([]);

  columns = computed(() => {
    const tasks = this.tasks();
    return [
      { name: TASK_STATUSES[0], tasks: tasks.filter((t) => t.status === TASK_STATUSES[0]) },
      { name: TASK_STATUSES[1], tasks: tasks.filter((t) => t.status === TASK_STATUSES[1]) },
      { name: TASK_STATUSES[2], tasks: tasks.filter((t) => t.status === TASK_STATUSES[2]) },
    ];
  });

  ngOnInit() {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks.set(data);
      },
    });
  }

  openCreateTaskModal(status: string) {
    const modalCreateTask = this.modalServicce.open(CreateTask);

    modalCreateTask.componentInstance.statTask = status;

    modalCreateTask.closed.subscribe((newTask: Task) => {
      this.createTask(newTask);
    });

    modalCreateTask.dismissed.subscribe(() => {
      console.log('Modal cerrado');
    });
  }

  private createTask(task: Task) {
    this.taskService.createTask(task).subscribe({
      next: (response) => {
        console.log(response);
        this.tasks.update(tu => [...tu, response])
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }
}
