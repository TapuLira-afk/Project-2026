import { Component, computed, effect, inject, Input, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TaskManagementService } from '../../services/task-management-service';
import { SIDEBAR_API, TAG_MANAGEMENT } from '../../../shared/tokens/tokens';
import { ThemeToggleComponent } from "../theme-toggle-component/theme-toggle-component";
import { NgbPopover, NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { TotalTasksCounter } from "../total-tasks-counter/total-tasks-counter";
import { RouterModule } from '@angular/router';
import { SEARCH_TYPE, SearchType } from '../../../shared/constants/constants';
import { HistoryManagementService } from '../../services/history-management-service';
@Component({
  selector: 'app-navbar',
  imports: [ReactiveFormsModule, ThemeToggleComponent, NgbPopover, NgbTooltip, TotalTasksCounter, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  standalone: true,
})
export class Navbar {
  private readonly taskMs = inject(TaskManagementService);
  private readonly sidebarService = inject(SIDEBAR_API);
  private readonly tagMs = inject(TAG_MANAGEMENT);
  private readonly historiesMS = inject(HistoryManagementService)

  @Input() whatSearch: SearchType = SEARCH_TYPE[0];

  // Lista de tags únicos disponibles
  filters = computed(() => {
    const tags = this.tagMs.isActiveTags();
    const names = tags.map(t => t.name);
    return [...new Set(names)];
  });

  // ACCESIBILIDAD: estado del offcanvas
  sidebarOpen: boolean = false;

  // ACCESIBILIDAD: estado del popover de filtros
  filterOpen: boolean = false;

  search = new FormControl('');

  private readonly cdr = inject(ChangeDetectorRef);
  // F14: último término del servicio ya sincronizado con el input.
  private lastSyncedTerm = '';

  constructor() {
    // F14: el input refleja el término del servicio (p. ej. cuando el tablero
    // limpia la búsqueda con «Limpiar») sin pisar al usuario mientras escribe:
    // solo se sincroniza cuando el término difiere del último sincronizado.
    effect(() => {
      const term = this.taskMs.searchTerm();
      if (term !== this.lastSyncedTerm) {
        this.lastSyncedTerm = term;
        this.search.setValue(term);
        this.cdr.markForCheck();
      }
    });
  }

  @ViewChild('filterButton', { read: NgbPopover }) filterPopover?: NgbPopover;
  // Getter público para el array de tags seleccionados
  get selectedTags() {
    return this.taskMs.selectedTags;
  }

  // ----- Métodos existentes -----
  onSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
    this.sidebarService.open();
  }

  onSubmit() {
    const term = this.search.value?.trim() || '';

    if (this.whatSearch === SEARCH_TYPE[0]) {
      this.taskMs.searchTasks(term);
      return;
    }

    if (this.whatSearch === SEARCH_TYPE[1]) {
      this.historiesMS.searchTasks(term);
    }
  }

  onEnter(event: Event) {
    event.preventDefault();
    this.onSubmit();
  }

  closeSidebar() {
    this.sidebarService.close();
    this.sidebarOpen = false; // Sincronizar estado al cerrar desde fuera
  }

  // Alternar selección de un tag
  toggleFilter(tag: string): void {
    const current = this.selectedTags();
    if (current.includes(tag)) {
      this.selectedTags.set(current.filter(t => t !== tag));
    } else {
      this.selectedTags.set([...current, tag]);
    }
  }

  // Limpiar todos los filtros
  clearFilters(): void {
    this.selectedTags.set([]);
    this.filterPopover?.close(); // opcional: cerrar popover al limpiar
  }

  // ACCESIBILIDAD: Sincronizar estado con el popover
  onFilterPopoverShown(): void {
    this.filterOpen = true;
  }

  onFilterPopoverHidden(): void {
    this.filterOpen = false;
  }
}