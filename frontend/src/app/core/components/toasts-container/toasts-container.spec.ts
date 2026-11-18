import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToastsContainer } from './toasts-container';
import { ToastApi } from '../../models/toast-api';
import { TOAST_API } from '../../../shared/tokens/tokens';

describe('ToastsContainer (Integration)', () => {
  let container: ToastsContainer;
  let mockToastApi: ToastApi;

  beforeEach(() => {
    // Mock del servicio de toasts
    mockToastApi = {
      show: vi.fn(),
      remove: vi.fn(),
      clear: vi.fn(),
      toasts: [],
      // Añade aquí cualquier otra propiedad o método requerido por ToastApi
    } as unknown as ToastApi;

    TestBed.configureTestingModule({
      providers: [
        ToastsContainer,
        { provide: TOAST_API, useValue: mockToastApi },
      ],
    });

    container = TestBed.inject(ToastsContainer);
  });

  it('should be created', () => {
    expect(container).toBeTruthy();
  });

  it('should inject the toast service', () => {
    expect(container.toastService).toBe(mockToastApi);
  });
});