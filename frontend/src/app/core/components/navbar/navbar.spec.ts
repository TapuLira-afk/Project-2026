// navbar.spec.ts
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { By } from '@angular/platform-browser';

import { Navbar } from './navbar';
import { TaskManagementService } from '../../services/task-management-service';
import { SIDEBAR_API, TAG_MANAGEMENT, THEME_API } from '../../../shared/tokens/tokens'; // ajusta la ruta
import { signal } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { TotalTasksCounter } from '../total-tasks-counter/total-tasks-counter';
import { ThemeToggleComponent } from '../theme-toggle-component/theme-toggle-component';
import { Task } from '../../models/task';
import { HistoryManagementService } from '../../services/history-management-service';
import { SEARCH_TYPE } from '../../../shared/constants/constants';

describe('Navbar (Integration)', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;
  let mockTaskMs: {
    istasks: ReturnType<typeof signal<Task[]>>;
    searchTasks: ReturnType<typeof vi.fn>;
    selectedTags: ReturnType<typeof signal<string[]>>;
    searchTerm: ReturnType<typeof signal<string>>;
  };
  let mockHistoryMS: {
    searchTasks: ReturnType<typeof vi.fn>;
  };
  let mockSidebarService: { open: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn> };
  let mockTagMs: { isActiveTags: ReturnType<typeof signal<{ name: string }[]>> };
  let mockThemeService: { currentTheme: ReturnType<typeof signal<string>>; toggleTheme: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockSidebarService = {
      open: vi.fn(),
      close: vi.fn(),
    };

    mockTaskMs = {
      istasks: signal<Task[]>([]),
      searchTasks: vi.fn(),
      selectedTags: signal<string[]>([]),
      searchTerm: signal<string>(''),
    };

    mockHistoryMS = {
      searchTasks: vi.fn(),
    };

    mockTagMs = {
      isActiveTags: signal<{ name: string }[]>([]),
    };

    mockThemeService = {
      currentTheme: signal('light'),
      toggleTheme: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        Navbar,
        ReactiveFormsModule,
        RouterTestingModule,
        TotalTasksCounter,
        ThemeToggleComponent,
      ],
      providers: [
        { provide: TaskManagementService, useValue: mockTaskMs },
        { provide: HistoryManagementService, useValue: mockHistoryMS },
        { provide: SIDEBAR_API, useValue: mockSidebarService },
        { provide: TAG_MANAGEMENT, useValue: mockTagMs },
        { provide: THEME_API, useValue: mockThemeService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('onSidebar', () => {
    it('should toggle sidebarOpen and call sidebarService.open()', () => {
      component.sidebarOpen = false;
      component.onSidebar();
      expect(component.sidebarOpen).toBe(true);
      expect(mockSidebarService.open).toHaveBeenCalledTimes(1);
    });
  });

  describe('closeSidebar', () => {
    it('should call sidebarService.close() and set sidebarOpen to false', () => {
      component.sidebarOpen = true;
      component.closeSidebar();
      expect(mockSidebarService.close).toHaveBeenCalledTimes(1);
      expect(component.sidebarOpen).toBe(false);
    });
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      // Establecer el modo de búsqueda explícitamente usando SEARCH_TYPE
      component.whatSearch = SEARCH_TYPE[0];
      mockTaskMs.searchTasks.mockClear();
      mockHistoryMS.searchTasks.mockClear();
    });

    it('should call taskMs.searchTasks with trimmed value when term is not empty', () => {
      component.search.setValue('  comprar leche  ');
      component.onSubmit();
      expect(mockTaskMs.searchTasks).toHaveBeenCalledTimes(1);
      expect(mockTaskMs.searchTasks).toHaveBeenCalledWith('comprar leche');
      expect(mockHistoryMS.searchTasks).not.toHaveBeenCalled();
    });

    it.each(['', '   ', null])(
      'should call taskMs.searchTasks with empty string when term is %s',
      (term) => {
        component.search.setValue(term);
        component.onSubmit();
        expect(mockTaskMs.searchTasks).toHaveBeenCalledTimes(1);
        expect(mockTaskMs.searchTasks).toHaveBeenCalledWith('');
        expect(mockHistoryMS.searchTasks).not.toHaveBeenCalled();
      }
    );

    it('should call historyMS.searchTasks when whatSearch is history', () => {
      component.whatSearch = SEARCH_TYPE[1];
      component.search.setValue('  buscar historia  ');
      component.onSubmit();
      expect(mockHistoryMS.searchTasks).toHaveBeenCalledTimes(1);
      expect(mockHistoryMS.searchTasks).toHaveBeenCalledWith('buscar historia');
      expect(mockTaskMs.searchTasks).not.toHaveBeenCalled();
    });

    it('should call historyMS.searchTasks with empty string when term is empty (history mode)', () => {
      component.whatSearch = SEARCH_TYPE[1];
      component.search.setValue('');
      component.onSubmit();
      expect(mockHistoryMS.searchTasks).toHaveBeenCalledTimes(1);
      expect(mockHistoryMS.searchTasks).toHaveBeenCalledWith('');
      expect(mockTaskMs.searchTasks).not.toHaveBeenCalled();
    });
  });
  describe('onEnter', () => {
    it('should prevent default and call onSubmit', () => {
      const onSubmitSpy = vi.spyOn(component, 'onSubmit');
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      const preventDefaultSpy = vi.spyOn(event, 'preventDefault');

      component.onEnter(event);

      expect(preventDefaultSpy).toHaveBeenCalledTimes(1);
      expect(onSubmitSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('toggleFilter', () => {
    it('should add tag if not present', () => {
      mockTaskMs.selectedTags.set(['frontend']);
      component.toggleFilter('backend');
      expect(component.selectedTags()).toEqual(['frontend', 'backend']);
    });

    it('should remove tag if already present', () => {
      mockTaskMs.selectedTags.set(['frontend', 'backend']);
      component.toggleFilter('frontend');
      expect(component.selectedTags()).toEqual(['backend']);
    });
  });

  describe('clearFilters', () => {
    it('should clear all selected tags and close popover', () => {
      mockTaskMs.selectedTags.set(['frontend', 'backend']);
      const closeSpy = vi.fn();
      component.filterPopover = { close: closeSpy } as any;

      component.clearFilters();

      expect(component.selectedTags()).toEqual([]);
      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear selected tags even if filterPopover is undefined', () => {
      mockTaskMs.selectedTags.set(['frontend']);
      component.filterPopover = undefined;
      component.clearFilters();
      expect(component.selectedTags()).toEqual([]);
    });
  });

  describe('filters computed', () => {
    it('should return unique tag names from isActiveTags', () => {
      mockTagMs.isActiveTags.set([
        { name: 'frontend' },
        { name: 'backend' },
        { name: 'frontend' }, // duplicado
      ]);
      fixture.detectChanges();

      expect(component.filters()).toEqual(['frontend', 'backend']);
    });

    it('should return empty array if no active tags', () => {
      mockTagMs.isActiveTags.set([]);
      fixture.detectChanges();
      expect(component.filters()).toEqual([]);
    });
  });

  describe('popover state', () => {
    it('should set filterOpen true on shown', () => {
      component.onFilterPopoverShown();
      expect(component.filterOpen).toBe(true);
    });

    it('should set filterOpen false on hidden', () => {
      component.onFilterPopoverHidden();
      expect(component.filterOpen).toBe(false);
    });
  });

  describe('template interactions', () => {
    it('should call onSidebar when menu button is clicked', () => {
      const spy = vi.spyOn(component, 'onSidebar');
      const button = fixture.debugElement.query(By.css('button[aria-label="Abrir menú de navegación"]'));
      button.triggerEventHandler('click', null);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should call onSubmit when search button is clicked', () => {
      const spy = vi.spyOn(component, 'onSubmit');
      component.search.setValue('test');
      const searchButton = fixture.debugElement.query(By.css('button[aria-label="Buscar tareas"]'));
      searchButton.triggerEventHandler('click', null);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should disable search button when input is empty', () => {
      component.search.setValue('');
      fixture.detectChanges();
      const searchButton = fixture.debugElement.query(By.css('button[aria-label="Buscar tareas"]'));
      expect(searchButton.nativeElement.disabled).toBe(true);
    });

    it('should call onEnter on Enter key in search input', () => {
      const spy = vi.spyOn(component, 'onEnter');
      const input = fixture.debugElement.query(By.css('#searchInput'));
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      input.triggerEventHandler('keydown.enter', event);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    // ─── F12: ayuda de búsqueda visible ───
    it('should show the search help as visible hint text, not visually-hidden (F12)', () => {
      fixture.detectChanges();
      const help = fixture.debugElement.query(By.css('#searchHelp'));
      expect(help).toBeTruthy();
      expect(help.nativeElement.classList.contains('visually-hidden')).toBe(false);
      expect(help.nativeElement.classList.contains('search-hint')).toBe(true);
      expect(help.nativeElement.textContent).toContain('Enter para buscar');
    });

    it('should show badge when filters are active', () => {
      mockTaskMs.selectedTags.set(['frontend']);
      fixture.detectChanges();
      const badge = fixture.debugElement.query(By.css('.bg-danger'));
      expect(badge).toBeTruthy();
    });
  });

  // ─── F14: el input de búsqueda se sincroniza con el servicio ───
  describe('sincronización del input de búsqueda (F14)', () => {
    it('vacía el input cuando el servicio limpia el término (botón «Limpiar» del tablero)', async () => {
      // El término del servicio pasa a tener valor (búsqueda enviada); el
      // input debe reflejarlo. signal.set('') posterior sí notifica porque
      // hay un delta real que sincronizar.
      mockTaskMs.searchTerm.set('abc');
      fixture.detectChanges();
      expect(component.search.value).toBe('abc');

      // El botón «Limpiar» del tablero vacía el término del servicio.
      mockTaskMs.searchTerm.set('');
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.search.value).toBe('');
    });

    it('no pisa el input mientras el usuario escribe (el término no ha cambiado)', async () => {
      // Término sincronizado desde el servicio (búsqueda ya enviada).
      mockTaskMs.searchTerm.set('react');
      fixture.detectChanges();
      expect(component.search.value).toBe('react');

      // El usuario sigue escribiendo por evento DOM: el término del servicio
      // no ha cambiado, la sincronización no debe pisar lo escrito.
      const input = fixture.debugElement.query(By.css('#searchInput')).nativeElement as HTMLInputElement;
      input.value = 'react + más';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.search.value).toBe('react + más');
      expect(input.value).toBe('react + más');
    });
  });
});