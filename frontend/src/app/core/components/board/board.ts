import { Component, computed, inject, OnInit} from '@angular/core';
import { TASK_STATUSES } from '../../../shared/constants/constants';
import { TaskManagementService } from '../../services/task-management-service';
import { REQUEST_TASK_DATA, TASK_API } from '../../../shared/tokens/tokens';
import { RequestTaskDataModalService } from '../../services/request-task-data-modal-service';
import { TasksServices } from '../../services/tasks-services';

@Component({
  selector: 'app-board',
  imports: [],
  templateUrl: './board.html',
  styleUrl: './board.scss',
  providers: [
  { provide: REQUEST_TASK_DATA, useClass: RequestTaskDataModalService },
  { provide: TASK_API, useClass: TasksServices },
]
})

export class Board implements OnInit {
  private readonly taskService = inject(TASK_API);
  private readonly requestTask = inject(REQUEST_TASK_DATA);
  private readonly taskMs = inject(TaskManagementService);

  columns = computed(() => {
    const tasks = this.taskMs.istasks();
    return [
      { name: TASK_STATUSES[0], tasks: tasks.filter((t) => t.status === TASK_STATUSES[0]) },
      { name: TASK_STATUSES[1], tasks: tasks.filter((t) => t.status === TASK_STATUSES[1]) },
      { name: TASK_STATUSES[2], tasks: tasks.filter((t) => t.status === TASK_STATUSES[2]) },
    ];
  });

  ngOnInit() {
    // Recogemos las notas
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.taskMs.istasks.set(data);
      },
    });
  }

  openCreateTaskModal(status: string) {
    this.requestTask.requestData(status).subscribe((task) => {
      if (task !== null) {
        this.taskMs.createTask(task);
      }
    });
  }

}
