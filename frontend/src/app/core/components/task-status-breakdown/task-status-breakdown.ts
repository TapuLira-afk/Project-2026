import { Component, computed, ElementRef, inject, Input, OnInit, Renderer2 } from '@angular/core';
import { TaskManagementService } from '../../services/task-management-service';
import { TASK_STATUSES, TASK_STATUS_LABELS } from '../../../shared/constants/constants';

@Component({
  selector: 'app-task-status-breakdown',
  imports: [],
  templateUrl: './task-status-breakdown.html',
  styleUrl: './task-status-breakdown.scss',
  standalone: true
})
export class TaskStatusBreakdown implements OnInit {

  private readonly taskMs = inject(TaskManagementService);
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);

  protected readonly TASK_STATUSES = TASK_STATUSES;

  @Input() statusTasks: string = '';
  @Input() bgColor: string = '#FFFFFF'

  statusLabel(): string {
    return TASK_STATUS_LABELS[this.statusTasks] ?? this.statusTasks;
  }

  ngOnInit() {
    this.renderer.setStyle(this.el.nativeElement, '--badge-bg', this.bgColor);
  }

  countTaks = computed(() => {
    switch (this.statusTasks) {
      case TASK_STATUSES[0]:
        return this.taskMs.tasksToDoCount();
      case TASK_STATUSES[1]:
        return this.taskMs.tasksInProgressCount();
      case TASK_STATUSES[2]:
        return this.taskMs.tasksDoneCount();
      default:
        return 0;
    }
  });
}
