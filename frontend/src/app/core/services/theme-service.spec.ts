import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme-service';
import { describe, it, expect, beforeEach, vi, afterEach, beforeAll } from 'vitest';
import { ApplicationRef, PLATFORM_ID, RendererFactory2, Renderer2 } from '@angular/core';
import { DOCUMENT } from '@angular/common';

describe('ThemeService', () => {
  let service: ThemeService;
  let appRef: ApplicationRef;
  let mockRenderer: Renderer2;
  const matchMediaMock = vi.fn();

  function createMockRenderer(): Renderer2 {
    return {
      setAttribute: vi.fn(),
      removeAttribute: vi.fn(),
      addClass: vi.fn(),
      removeClass: vi.fn(),
      setStyle: vi.fn(),
      removeStyle: vi.fn(),
      setProperty: vi.fn(),
      setValue: vi.fn(),
      listen: vi.fn(),
      createElement: vi.fn(),
      createComment: vi.fn(),
      createText: vi.fn(),
      appendChild: vi.fn(),
      insertBefore: vi.fn(),
      removeChild: vi.fn(),
      selectRootElement: vi.fn(),
      parentNode: vi.fn(),
      nextSibling: vi.fn(),
      destroy: vi.fn(),
      data: {},
      destroyNode: vi.fn(),
    };
  }

  beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: matchMediaMock,
    });
  });

  beforeEach(() => {
    mockRenderer = createMockRenderer();

    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: RendererFactory2, useValue: { createRenderer: () => mockRenderer } },
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: DOCUMENT, useValue: document },
      ],
    });

    localStorage.clear();
    matchMediaMock.mockReset();
    matchMediaMock.mockReturnValue({ matches: false });
  });

  afterEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  // Función auxiliar: inyecta el servicio y el ApplicationRef, y ejecuta la detección de cambios
  function initService() {
    service = TestBed.inject(ThemeService);
    appRef = TestBed.inject(ApplicationRef);
    appRef.tick(); // ejecuta los efectos pendientes
  }

  it('should be created', () => {
    initService();
    expect(service).toBeTruthy();
  });

  describe('initializeTheme', () => {
    it('should set theme from localStorage if available', () => {
      localStorage.setItem('app-theme', 'dark');
      initService();
      expect(service.currentTheme()).toBe('dark');
    });

    it('should set light theme if no localStorage and prefers-color-scheme is light', () => {
      matchMediaMock.mockReturnValue({ matches: false });
      initService();
      expect(service.currentTheme()).toBe('light');
    });

    it('should set dark theme if prefers-color-scheme is dark', () => {
      matchMediaMock.mockReturnValue({ matches: true });
      initService();
      expect(service.currentTheme()).toBe('dark');
    });

    it('should not fail if not in browser (PLATFORM_ID not browser)', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          { provide: RendererFactory2, useValue: { createRenderer: () => createMockRenderer() } },
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: DOCUMENT, useValue: document },
        ],
      });
      service = TestBed.inject(ThemeService);
      appRef = TestBed.inject(ApplicationRef);
      appRef.tick();
      expect(service.currentTheme()).toBe('light');
    });
  });

  describe('toggleTheme / setTheme', () => {
    beforeEach(() => {
      initService();
    });

    it('should switch from light to dark', () => {
      service.setTheme('light');
      appRef.tick();
      service.toggleTheme();
      appRef.tick();
      expect(service.currentTheme()).toBe('dark');
    });

    it('should switch from dark to light', () => {
      service.setTheme('dark');
      appRef.tick();
      service.toggleTheme();
      appRef.tick();
      expect(service.currentTheme()).toBe('light');
    });

    it('should update the theme signal', () => {
      service.setTheme('dark');
      appRef.tick();
      expect(service.currentTheme()).toBe('dark');
      service.setTheme('light');
      appRef.tick();
      expect(service.currentTheme()).toBe('light');
    });
  });

  describe('applyTheme (DOM changes)', () => {
    beforeEach(() => {
      initService();
      vi.clearAllMocks();
    });

    it('should set data-bs-theme attribute on html element', () => {
      service.setTheme('dark');
      appRef.tick();
      expect(mockRenderer.setAttribute).toHaveBeenCalledWith(
        document.documentElement,
        'data-bs-theme',
        'dark'
      );
    });

    it('should remove old theme classes and add new one', () => {
      service.setTheme('dark');
      appRef.tick();
      expect(mockRenderer.removeClass).toHaveBeenCalledWith(document.documentElement, 'light-theme');
      expect(mockRenderer.removeClass).toHaveBeenCalledWith(document.documentElement, 'dark-theme');
      expect(mockRenderer.addClass).toHaveBeenCalledWith(document.documentElement, 'dark-theme');
    });

    it('should update DOM on theme changes via effect', () => {
      service.setTheme('light');
      appRef.tick();
      vi.clearAllMocks();
      service.setTheme('dark');
      appRef.tick();
      expect(mockRenderer.setAttribute).toHaveBeenCalledWith(
        document.documentElement,
        'data-bs-theme',
        'dark'
      );
      expect(mockRenderer.addClass).toHaveBeenCalledWith(document.documentElement, 'dark-theme');
    });
  });

  describe('localStorage persistence', () => {
    beforeEach(() => {
      initService();
      vi.clearAllMocks();
    });

    it('should save theme to localStorage when changed', () => {
      service.setTheme('dark');
      appRef.tick();
      expect(localStorage.getItem('app-theme')).toBe('dark');
      service.toggleTheme();
      appRef.tick();
      expect(localStorage.getItem('app-theme')).toBe('light');
    });
  });

  // 🆕 Bloque añadido para cubrir effectiveTheme
  describe('effectiveTheme', () => {
    beforeEach(() => {
      initService();
    });

    it('should reflect the current theme signal', () => {
      // Valor inicial (light o según preferencia, aquí asumimos light)
      expect(service.effectiveTheme()).toBe('light');

      service.setTheme('dark');
      appRef.tick();
      expect(service.effectiveTheme()).toBe('dark');

      service.toggleTheme();
      appRef.tick();
      expect(service.effectiveTheme()).toBe('light');
    });

    it('should change when theme changes even without reading currentTheme', () => {
      service.setTheme('dark');
      appRef.tick();
      // Accedemos directamente a effectiveTheme sin tocar currentTheme
      expect(service.effectiveTheme()).toBe('dark');
    });
  });
});