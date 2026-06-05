import { Component, inject, OnInit } from '@angular/core';
import { TasksServices } from '../../services/tasks-services';
import { Column } from '../../models/column';
@Component({
  selector: 'app-board',
  imports: [],
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board implements OnInit {
  private readonly taskService = inject(TasksServices);

  columns: Column[] = [
    { name: 'To Do', tasks: [] },
    { name: 'In Progress', tasks: [] },
    { name: 'Done', tasks: [] },
  ];

  ngOnInit() {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        data.forEach(task => {
          
          const column = this.columns.find(c=> c.name === task.status);

          if(column){
            column.tasks?.push(task);
          }

        })
      },
    });
  }
}
