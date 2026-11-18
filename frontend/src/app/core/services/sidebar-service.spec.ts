import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as bootstrap from 'bootstrap';
import { SidebarService } from './sidebar-service';

vi.mock('bootstrap');

describe('SidebarService', () => {
  let service: SidebarService;
  let mockInstance: any;

  beforeEach(() => {
    mockInstance = {
      show: vi.fn(),
      hide: vi.fn(),
      dispose: vi.fn(),
    };
    // Resetear el mock de Offcanvas para limpiar llamadas anteriores
    const offcanvasMock = vi.mocked(bootstrap.Offcanvas);
    offcanvasMock.mockReset();
    offcanvasMock.mockImplementation(function () {
      return mockInstance;
    });

    TestBed.configureTestingModule({ providers: [SidebarService] });
    service = TestBed.inject(SidebarService);
  });

  afterEach(() => {
    vi.clearAllMocks(); // limpia mocks y espías
  });


  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initialize()', () => {
    let element: HTMLDivElement;

    beforeEach(() => {
      element = document.createElement('div');
      document.body.appendChild(element);
    });

    afterEach(() => {
      document.body.removeChild(element);
    });

    it('should create a bootstrap Offcanvas instance with default options', () => {
      service.initialize(element);
      expect(bootstrap.Offcanvas).toHaveBeenCalledWith(element, {
        backdrop: true,
        keyboard: true,
      });
    });

    it('should dispose previous instance if initialize is called again', () => {
      service.initialize(element);
      const firstDisposeSpy = mockInstance.dispose;
      service.initialize(element);
      expect(firstDisposeSpy).toHaveBeenCalled();
      expect(bootstrap.Offcanvas).toHaveBeenCalledTimes(2);
    });

    it('should call show() when action is "open"', () => {
      service.initialize(element);
      service.open();
      expect(mockInstance.show).toHaveBeenCalled();
    });

    it('should call hide() when action is "close"', () => {
      service.initialize(element);
      service.close();
      expect(mockInstance.hide).toHaveBeenCalled();
    });

    it('should not crash if actions are emitted before initialization', () => {
      expect(() => service.open()).not.toThrow();
      expect(() => service.close()).not.toThrow();
    });

    it('should work again after dispose and reinitialize', () => {
      service.initialize(element);
      service.dispose();
      service.initialize(element);
      service.open();
      expect(mockInstance.show).toHaveBeenCalled();
    });
  });

  describe('open() and close()', () => {
    it('should emit "open" on offcanvasAction$', () => {
      const spy = vi.fn();
      service.offcanvasAction$.subscribe(spy);
      service.open();
      expect(spy).toHaveBeenCalledWith('open');
    });

    it('should emit "close" on offcanvasAction$', () => {
      const spy = vi.fn();
      service.offcanvasAction$.subscribe(spy);
      service.close();
      expect(spy).toHaveBeenCalledWith('close');
    });
  });

  describe('dispose()', () => {
    let element: HTMLDivElement;

    beforeEach(() => {
      element = document.createElement('div');
      document.body.appendChild(element);
      service.initialize(element);
    });

    afterEach(() => {
      document.body.removeChild(element);
    });

    it('should call dispose() on the offcanvas instance', () => {
      service.dispose();
      expect(mockInstance.dispose).toHaveBeenCalled();
    });

    it('should set offcanvasInstance to null', () => {
      service.dispose();
      expect((service as any).offcanvasInstance).toBeNull();
    });

    it('should unsubscribe from the subscription, so later actions do not affect the offcanvas', () => {
      service.dispose();
      service.open();
      service.close();
      expect(mockInstance.show).not.toHaveBeenCalled();
      expect(mockInstance.hide).not.toHaveBeenCalled();
    });
  });
});