import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { retryInterceptor } from './retry.interceptor';

describe('retryInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([retryInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  it('should retry after 5s on 5xx errors and succeed', async () => {
    let result: string | undefined;

    http.get<string>('/api/test').subscribe((res) => (result = res));

    const first = httpMock.expectOne('/api/test');
    expect(first.request.method).toBe('GET');
    first.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    await vi.advanceTimersByTimeAsync(5000);

    const second = httpMock.expectOne('/api/test');
    second.flush('ok');

    expect(result).toBe('ok');
  });

  it('should retry on network errors (status 0)', async () => {
    let result: string | undefined;

    http.get<string>('/api/test').subscribe((res) => (result = res));

    httpMock.expectOne('/api/test').flush('Network Error', { status: 0, statusText: 'Unknown Error' });

    await vi.advanceTimersByTimeAsync(5000);

    httpMock.expectOne('/api/test').flush('ok');

    expect(result).toBe('ok');
  });

  it('should not retry on 4xx errors', () => {
    let error: any;

    http.get('/api/test').subscribe({
      error: (err) => (error = err),
    });

    httpMock.expectOne('/api/test').flush('Not Found', { status: 404, statusText: 'Not Found' });

    expect(error.status).toBe(404);
    httpMock.expectNone('/api/test');
  });

  it('should give up after retrying twice on persistent 5xx errors', async () => {
    let error: any;

    http.get('/api/test').subscribe({
      error: (err) => (error = err),
    });

    httpMock.expectOne('/api/test').flush('err', { status: 500, statusText: 'Internal Server Error' });

    await vi.advanceTimersByTimeAsync(5000);
    httpMock.expectOne('/api/test').flush('err', { status: 500, statusText: 'Internal Server Error' });

    await vi.advanceTimersByTimeAsync(5000);
    httpMock.expectOne('/api/test').flush('err', { status: 500, statusText: 'Internal Server Error' });

    // Con count: 2 solo se hacen 3 peticiones en total (1 inicial + 2 reintentos)
    expect(error.status).toBe(500);
    httpMock.expectNone('/api/test');
  });
});