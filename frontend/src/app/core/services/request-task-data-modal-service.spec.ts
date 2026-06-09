import { TestBed } from '@angular/core/testing';

import { RequestTaskDataModalService } from './request-task-data-modal-service';

describe('RequestTaskDataModalService', () => {
  let service: RequestTaskDataModalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RequestTaskDataModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
