import { TestBed } from '@angular/core/testing';

import { TagServices } from './tag-service';
import { Tag } from '../models/tag';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from './../../../environments/environment';

describe('TagServices (Integration)', () => {
  let service: TagServices;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.apiUrl}/api/tags`;
  const getOrCreateUrl = `${baseUrl}/get-or-create`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        TagServices,
      ],
    });

    service = TestBed.inject(TagServices);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verifica que no haya peticiones pendientes
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTags', () => {
    it('should retrieve all tags', () => {
      const mockTags: Tag[] = [
        { id: 1, name: 'frontend' },
        { id: 2, name: 'backend' },
      ];
      let result: Tag[] | undefined;

      service.getTags().subscribe(data => result = data);

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockTags);

      expect(result).toEqual(mockTags);
    });

    it('should handle error on getTags', () => {
      let errorResponse: any;

      service.getTags().subscribe({
        next: () => { throw new Error('Expected error, but got data'); },
        error: err => errorResponse = err,
      });

      const req = httpMock.expectOne(baseUrl);
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(errorResponse.status).toBe(500);
      expect(errorResponse.statusText).toBe('Internal Server Error');
    });
  });

  describe('getTag', () => {
    it('should retrieve tags by name', () => {
      const tagName = 'frontend';
      const mockTags: Tag[] = [{ id: 1, name: 'frontend' }];
      let result: Tag[] | undefined;

      service.getTag(tagName).subscribe(data => result = data);

      const req = httpMock.expectOne(`${baseUrl}/${tagName}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTags);

      expect(result).toEqual(mockTags);
    });

    it('should handle error on getTag', () => {
      const tagName = 'unknown';
      let errorResponse: any;

      service.getTag(tagName).subscribe({
        next: () => { throw new Error('Expected error, but got data'); },
        error: err => errorResponse = err,
      });

      const req = httpMock.expectOne(`${baseUrl}/${tagName}`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });

      expect(errorResponse.status).toBe(404);
      expect(errorResponse.statusText).toBe('Not Found');
    });
  });

  describe('createTag', () => {
    it('should create a tag', () => {
      const newTag: Tag = { name: 'mobile' };
      const createdTag: Tag = { id: 3, name: 'mobile' };
      let result: Tag | undefined;

      service.createTag(newTag).subscribe(data => result = data);

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newTag);
      req.flush(createdTag);

      expect(result).toEqual(createdTag);
    });

    it('should handle error on createTag', () => {
      const newTag: Tag = { name: '' };
      let errorResponse: any;

      service.createTag(newTag).subscribe({
        next: () => { throw new Error('Expected error, but got data'); },
        error: err => errorResponse = err,
      });

      const req = httpMock.expectOne(baseUrl);
      req.flush('Validation failed', { status: 400, statusText: 'Validation failed' });

      expect(errorResponse.status).toBe(400);
      expect(errorResponse.statusText).toBe('Validation failed');
    });
  });

  describe('getOrCreateTag', () => {
    it('should get or create a tag via special endpoint', () => {
      const tagToFind: Tag = { name: 'frontend' };
      const returnedTag: Tag = { id: 1, name: 'frontend' };
      let result: Tag | undefined;

      service.getOrCreateTag(tagToFind).subscribe(data => result = data);

      const req = httpMock.expectOne(getOrCreateUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(tagToFind);
      req.flush(returnedTag);

      expect(result).toEqual(returnedTag);
    });

    it('should handle error on getOrCreateTag', () => {
      const tag: Tag = { name: 'bad' };
      let errorResponse: any;

      service.getOrCreateTag(tag).subscribe({
        next: () => { throw new Error('Expected error, but got data'); },
        error: err => errorResponse = err,
      });

      const req = httpMock.expectOne(getOrCreateUrl);
      req.flush('Server Error', { status: 500, statusText: 'Server Error' });

      expect(errorResponse.status).toBe(500);
    });
  });

  describe('deleteTag', () => {
    it('should delete a tag', () => {
      const tagToDelete: Tag = { id: 1, name: 'frontend' };
      let result: Tag | undefined;

      service.deleteTag(tagToDelete).subscribe(data => result = data);

      const req = httpMock.expectOne(`${baseUrl}/${tagToDelete.id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(tagToDelete);

      expect(result).toEqual(tagToDelete);
    });

    it('should handle error on deleteTag', () => {
      const tagToDelete: Tag = { id: 999, name: 'ghost' };
      let errorResponse: any;

      service.deleteTag(tagToDelete).subscribe({
        next: () => { throw new Error('Expected error, but got data'); },
        error: err => errorResponse = err,
      });

      const req = httpMock.expectOne(`${baseUrl}/${tagToDelete.id}`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });

      expect(errorResponse.status).toBe(404);
    });
  });
});