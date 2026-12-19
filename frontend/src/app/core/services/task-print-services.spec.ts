import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from './../../../environments/environment';
import { TaskExportService } from './task-print-services'


describe('TaskExportService', () => {
  let service: TaskExportService;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.apiUrl}/api/tasks/export`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        TaskExportService],
    });

    service = TestBed.inject(TaskExportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Verifica que no queden solicitudes HTTP pendientes
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('exportAllTasks', () => {
    it('should request a blob from the correct endpoint', () => {
      const mockBlob = new Blob(['csv,data'], { type: 'text/csv' });
      let response: Blob | undefined;

      service.exportAllTasks().subscribe((blob) => (response = blob));

      const req = httpMock.expectOne(`${baseUrl}/all`);
      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');

      req.flush(mockBlob);

      expect(response).toEqual(mockBlob);
    });
  });

  describe('exportTaskById', () => {
    it('should request a blob from the task endpoint', () => {
      const taskId = 99;
      const mockBlob = new Blob(['id,1'], { type: 'text/csv' });
      let response: Blob | undefined;

      service.exportTaskById(taskId).subscribe((blob) => (response = blob));

      const req = httpMock.expectOne(`${baseUrl}/${taskId}`);
      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');

      req.flush(mockBlob);

      expect(response).toEqual(mockBlob);
    });
  });

  describe('exportTasksByStatus', () => {
    it('should request a blob with the status as query param', () => {
      const status = 'PENDING';
      const mockBlob = new Blob(['status,pending'], { type: 'text/csv' });
      let response: Blob | undefined;

      service.exportTasksByStatus(status).subscribe((blob) => (response = blob));

      const req = httpMock.expectOne((request) =>
        request.url === `${baseUrl}/status` &&
        request.params.get('status') === status
      );

      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');

      req.flush(mockBlob);

      expect(response).toEqual(mockBlob);
    });
  });

  describe('downloadFile', () => {
    it('should create an anchor, click it, and revoke the object URL', () => {
      // Mocks de funciones globales
      const createObjectURLSpy = vi
        .spyOn(window.URL, 'createObjectURL')
        .mockReturnValue('blob:mock-url');

      const revokeObjectURLSpy = vi
        .spyOn(window.URL, 'revokeObjectURL')
        .mockImplementation(() => undefined);

      // Mock del elemento <a>
      const anchorMock = {
        href: '',
        download: '',
        click: vi.fn(),
      } as unknown as HTMLAnchorElement;

      const createElementSpy = vi
        .spyOn(document, 'createElement')
        .mockReturnValue(anchorMock);

      const appendChildSpy = vi
        .spyOn(document.body, 'appendChild')
        .mockImplementation((node) => node);

      const removeChildSpy = vi
        .spyOn(document.body, 'removeChild')
        .mockImplementation((node) => node);

      const blob = new Blob(['contenido'], { type: 'text/csv' });
      const filename = 'tareas.csv';

      service.downloadFile(blob, filename);

      expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(anchorMock.href).toBe('blob:mock-url');
      expect(anchorMock.download).toBe(filename);
      expect(appendChildSpy).toHaveBeenCalledWith(anchorMock);
      expect(anchorMock.click).toHaveBeenCalledTimes(1);
      expect(removeChildSpy).toHaveBeenCalledWith(anchorMock);
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');
    });
  });
});