import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';

import { ToastsContainer } from './toasts-container';
import { ToastApi } from '../../models/toast-api';
import { ToastInfo } from '../../models/toast-info';
import { TOAST_API } from '../../../shared/tokens/tokens';

describe('ToastsContainer (Integration)', () => {
  let container: ToastsContainer;
  let mockToastApi: ToastApi;
  let toastsSignal: WritableSignal<ToastInfo[]>;

  beforeEach(() => {
    // Mock del servicio de toasts
    toastsSignal = signal<ToastInfo[]>([]);
    mockToastApi = {
      show: vi.fn(),
      remove: vi.fn(),
      clear: vi.fn(),
      toasts: toastsSignal,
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

  // ─── F1: botón de acción «Deshacer» en el toast ───
  it('should render an action button when the toast has an action and run it on click (F1)', () => {
    const runSpy = vi.fn();
    toastsSignal.set([
      {
        header: 'Tarea Eliminada',
        body: 'La tarea con título Task 1 se ha eliminado.',
        action: { label: 'Deshacer', run: runSpy },
      },
    ]);

    const fixture = TestBed.createComponent(ToastsContainer);
    fixture.detectChanges();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('button')
    );
    expect(buttons).toHaveLength(1);
    expect(buttons[0].textContent).toContain('Deshacer');

    buttons[0].click();
    expect(runSpy).toHaveBeenCalledTimes(1);
  });

  it('should not render an action button when the toast has no action', () => {
    toastsSignal.set([
      { header: 'Tarea Creada', body: 'La tarea con título Task 1 se ha creado correctamente.' },
    ]);

    const fixture = TestBed.createComponent(ToastsContainer);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('button')).toHaveLength(0);
  });
});
