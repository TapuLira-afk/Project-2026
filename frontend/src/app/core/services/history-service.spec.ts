import { TestBed } from '@angular/core/testing';

import { HistoryService } from './history-service';
import { environment } from './../../../environments/environment';
import { TaskHistory } from '../models/task-history';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('HistoryService', () => {
  let service: HistoryService;
  let httpMock: HttpTestingController;

  const mockHistory: TaskHistory = {
    id: 1,
    taskId: 101,
    action: 'Created Task',
    actionDate: '2025-01-01T10:00:00',
    values: {
      id: 101,
      title: 'Task 1',
      description: 'Desc 1',
      version: 1,
      status: 'To Do',
      dueDate: '2025-01-05',
      tags: ['frontend'],
    },
  };

  const baseUrl = `${environment.apiUrl}/api/history`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HistoryService],
    });

    service = TestBed.inject(HistoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verifica que no haya peticiones pendientes
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAllHistory', () => {
    it('should GET all histories', () => {
      const response: TaskHistory[] = [mockHistory];

      service.getAllHistory().subscribe((res) => {
        expect(res).toEqual(response);
      });

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('GET');
      req.flush(response);
    });
  });

  describe('createHistory', () => {
    it('should POST new history', () => {
      service.createHistory(mockHistory).subscribe((res) => {
        expect(res).toEqual(mockHistory);
      });

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockHistory);
      req.flush(mockHistory);
    });
  });

  describe('deleteAllHistory', () => {
    it('should DELETE all histories', () => {
      service.deleteAllHistory().subscribe();

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('deleteHistoryForTask', () => {
    it('should DELETE history for a specific task', () => {
      const taskId = 123;

      service.deleteHistoryForTask(taskId).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/task/${taskId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('deleteHistory', () => {
    it('should DELETE a history record by id', () => {
      const id = 456;

      service.deleteHistory(id).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/${id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
});