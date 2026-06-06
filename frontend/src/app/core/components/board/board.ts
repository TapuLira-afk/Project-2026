import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { TasksServices } from '../../services/tasks-services';
import { Column } from '../../models/column';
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


  columns: Column[] = [];

  ngOnInit() {
    const status = TASK_STATUSES;

    status.forEach((nc) =>
      this.columns.push({
        name: nc,
        tasks: [],
      }),
    );

    this.taskService.getTasks().subscribe({
      next: (data) => {
        data.forEach((task) => {
          this.distributeTasks(task);
        });
      this.cdr.detectChanges(); 
      },
    });
  }

  openCreateTaskModal(status: string) {
    const modalCreateTask = this.modalServicce.open(CreateTask);

    modalCreateTask.componentInstance.statTask = status;

    modalCreateTask.closed.subscribe((newTask: Task) => {
      this.distributeTasks(newTask);
      this.cdr.detectChanges(); 
    });

    modalCreateTask.dismissed.subscribe(() => {
      console.log('Modal cerrado');
    });
  }

  private distributeTasks(task: Task) {
    const column = this.columns.find((c) => c.name === task.status);

    if (column) {
      column.tasks?.push(task);
    }
  }
}
