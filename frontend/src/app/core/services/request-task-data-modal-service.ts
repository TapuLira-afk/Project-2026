import { inject, Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Observable } from 'rxjs';
import { Task } from '../models/task';
import { CreateTask } from '../components/create-task/create-task';
import { RequestTaskData } from '../models/request-task-data';

@Injectable({
  providedIn: 'root',
})
export class RequestTaskDataModalService implements RequestTaskData {
  private readonly modalServicce = inject(NgbModal);

  requestData(initialStatus: string): Observable<Task | null> {
    const modalCreateTask = this.modalServicce.open(CreateTask);

    modalCreateTask.componentInstance.statTask = initialStatus;

    return new Observable((observer) => {
      modalCreateTask.closed.subscribe((newTask: Task) => {
        observer.next(newTask);
        observer.complete();
      });

      modalCreateTask.dismissed.subscribe(() => {
        console.log('Modal cerrado');
        observer.next(null);
        observer.complete();
      });
    });
  }

}
