import { Component, computed, inject, Input } from '@angular/core';
import { TaskManagementService } from '../../services/task-management-service';

@Component({
  selector: 'app-total-tasks-counter',
  imports: [],
  templateUrl: './total-tasks-counter.html',
  styleUrl: './total-tasks-counter.scss',
  standalone: true,
})
export class TotalTasksCounter {
  private readonly taskMs = inject(TaskManagementService);

  @Input() text: string = '';

  countTaks = computed(() => this.taskMs.istasks().length);
}
