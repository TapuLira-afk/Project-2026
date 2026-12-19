import { Component, computed, inject, Input, OnInit } from '@angular/core';
import { TaskManagementService } from '../../services/task-management-service';
import { Task } from '../../models/task';

@Component({
  selector: 'app-tagged-task-counter',
  imports: [],
  templateUrl: './tagged-task-counter.html',
  styleUrl: './tagged-task-counter.scss',
  standalone: true
})
export class TaggedTaskCounter implements OnInit {
  private readonly taskMS = inject(TaskManagementService);

  @Input() task!: Task;

  countTag = computed(() => { return this.taskMS.getTagsOfTaskCount(this.task) })

  ngOnInit(): void {
    console.log(this.countTag())
    const log = document.querySelector('.total-tasks-counter')?.textContent;
    console.log(log)
  }
}
