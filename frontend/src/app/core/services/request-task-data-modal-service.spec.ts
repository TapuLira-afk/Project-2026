import { TestBed } from '@angular/core/testing';

import { RequestTaskDataModalService } from './request-task-data-modal-service';
import { Subject } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CreateTask } from '../components/create-task/create-task';
import { Task } from '../models/task';

describe('RequestTaskDataModalService', () => {
  let service: RequestTaskDataModalService;
  let mockModalService: any;
  let mockModalRef: any;
  let closedSubject: Subject<any>;
  let dismissedSubject: Subject<any>;


  beforeEach(() => {
    closedSubject = new Subject<any>();
    dismissedSubject = new Subject<any>();

    mockModalRef = {
      componentInstance: {},
      closed: closedSubject.asObservable(),
      dismissed: dismissedSubject.asObservable()
    };

    mockModalService = {
      open: vi.fn().mockReturnValue(mockModalRef)
    }
    TestBed.configureTestingModule({
      providers: [
        RequestTaskDataModalService,
        { provide: NgbModal, useValue: mockModalService }
      ]
    });
    service = TestBed.inject(RequestTaskDataModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should open the modal with CreateTask component', () => {
    const initialStatus = 'To Do';

    service.requestData(initialStatus).subscribe();

    expect(mockModalService.open).toHaveBeenCalledWith(CreateTask)
  });

  it('should set statTask on modal component instance', () => {
    const initialStatus = 'In Progress';

    service.requestData(initialStatus).subscribe();

    expect(mockModalRef.componentInstance.statTask).toBe(initialStatus);
  });

  it('should emit the new task when modal is closed', () => {
    const newTask: Task = {
      id: 1,
      title: 'New Task',
      description: 'Example',
      status: 'To Do'
    };

    let result: Task | null | undefined;

    service.requestData('To Do').subscribe(data => result = data);

    // Simulamos que el modal se cierra emitiendo la tarea
    closedSubject.next(newTask);

    expect(result).toBe(newTask);
  });

  it('should emit null when modal is dismissed', () => {
    let result: Task | null | undefined;

    service.requestData('To Do').subscribe(data => result = data);

    dismissedSubject.next(null);

    expect(result).toBe(null);
  });
});
