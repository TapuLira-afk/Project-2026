// theme-toggle.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { By } from '@angular/platform-browser';
import { ThemeToggleComponent } from './theme-toggle-component';
import { THEME_API } from '../../../shared/tokens/tokens';

describe('ThemeToggleComponent', () => {
  let component: ThemeToggleComponent;
  let fixture: ComponentFixture<ThemeToggleComponent>;
  let themeSignal: ReturnType<typeof signal<'light' | 'dark'>>;
  let mockThemeService: { toggleTheme: any; currentTheme: any };

  beforeEach(async () => {
    themeSignal = signal<'light' | 'dark'>('light');

    mockThemeService = {
      toggleTheme: vi.fn().mockImplementation(() => {
        themeSignal.set(themeSignal() === 'light' ? 'dark' : 'light');
      }),
      currentTheme: themeSignal, // La señal directamente, no asReadonly
    };

    await TestBed.configureTestingModule({
      imports: [ThemeToggleComponent],
      providers: [{ provide: THEME_API, useValue: mockThemeService }],
    }).compileComponents();

    fixture = TestBed.createComponent(ThemeToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('template rendering', () => {
    it('should show moon icon and "dark theme" text when theme is light', () => {
      themeSignal.set('light');
      fixture.detectChanges();

      const icon = fixture.debugElement.query(By.css('i.bi-moon'));
      const sunIcon = fixture.debugElement.query(By.css('i.bi-sun'));
      const span = fixture.debugElement.query(By.css('span.visually-hidden'));
      const button = fixture.debugElement.query(By.css('button'));

      expect(icon).toBeTruthy();
      expect(sunIcon).toBeFalsy();
      expect(span.nativeElement.textContent.trim()).toBe('Cambiar a tema oscuro');
      expect(button.nativeElement.getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
    });

    it('should show sun icon and "light theme" text when theme is dark', () => {
      themeSignal.set('dark');
      fixture.detectChanges();

      const sunIcon = fixture.debugElement.query(By.css('i.bi-sun'));
      const moonIcon = fixture.debugElement.query(By.css('i.bi-moon'));
      const span = fixture.debugElement.query(By.css('span.visually-hidden'));
      const button = fixture.debugElement.query(By.css('button'));

      expect(sunIcon).toBeTruthy();
      expect(moonIcon).toBeFalsy();
      expect(span.nativeElement.textContent.trim()).toBe('Cambiar a tema claro');
      expect(button.nativeElement.getAttribute('aria-label')).toBe('Cambiar a tema claro');
    });

    it('should update icon and text after toggleTheme() is called', () => {
      themeSignal.set('light');
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('i.bi-moon'))).toBeTruthy();

      const button = fixture.debugElement.query(By.css('button'));
      button.triggerEventHandler('click', null);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('i.bi-sun'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('i.bi-moon'))).toBeFalsy();
    });
  });

  describe('themeAnnouncement', () => {
    it('should announce "claro" when toggling from dark to light', () => {
      vi.useFakeTimers();

      themeSignal.set('dark');
      fixture.detectChanges();

      const button = fixture.debugElement.query(By.css('button'));
      button.triggerEventHandler('click', null);
      fixture.detectChanges();

      expect(component.themeAnnouncement).toBe('Tema cambiado a claro');

      vi.advanceTimersByTime(3000);
      expect(component.themeAnnouncement).toBe('');
    });

    it('should announce theme change and clear after 3 seconds', () => {
      vi.useFakeTimers();

      themeSignal.set('light');
      fixture.detectChanges();

      // Simular clic para alternar a oscuro
      const button = fixture.debugElement.query(By.css('button'));
      button.triggerEventHandler('click', null);
      fixture.detectChanges();

      expect(component.themeAnnouncement).toBe('Tema cambiado a oscuro');

      vi.advanceTimersByTime(3000);
      expect(component.themeAnnouncement).toBe('');
    });

    it('should update announcement automatically via effect', () => {
      vi.useFakeTimers();

      // Cambiar la señal directamente (sin clic)
      themeSignal.set('dark');
      fixture.detectChanges();

      expect(component.themeAnnouncement).toBe('Tema cambiado a oscuro');

      vi.advanceTimersByTime(3000);
      expect(component.themeAnnouncement).toBe('');
    });
  });

  it('should call themeService.toggleTheme when button is clicked', () => {
    const button = fixture.debugElement.query(By.css('button'));
    button.triggerEventHandler('click', null);
    expect(mockThemeService.toggleTheme).toHaveBeenCalledTimes(1);
  });
});