import { Component, computed, ElementRef, inject, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { MESSAGE_WARNING, TASK_STATUSES, TASK_STATUS_LABELS, COLUMN_HEADER_COLOR } from '../../../shared/constants/constants';
import { TaskManagementService } from '../../services/task-management-service';
import { CSS_VARIABLE_API, MESSAGE_MODAL_API, REQUEST_TASK_DATA, TAG_MANAGEMENT, TASK_MOVEMENT } from '../../../shared/tokens/tokens';
import { Task } from '../../models/task';
import { EditableDirective } from '../../directives/editable-directive';
import { NgbPopoverModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TaskStatusBreakdown } from "../task-status-breakdown/task-status-breakdown";
import { TaskPrintButton } from "../task-print-button/task-print-button";
import { Tag } from '../../models/tag';
import { DatePipe } from '@angular/common';
import { DateUtilsService } from '../../services/date-utils-service';

@Component({
  selector: 'app-board',
  imports: [
    CdkDropList,
    CdkDrag,
    CdkDropListGroup,
    EditableDirective,
    NgbTooltipModule,
    NgbPopoverModule,
    TaskStatusBreakdown,
    TaskPrintButton,
    DatePipe
  ],
  templateUrl: './board.html',
  styleUrl: './board.scss',
  standalone: true
})
export class Board implements OnInit, AfterViewInit {
  private readonly requestTask = inject(REQUEST_TASK_DATA);
  readonly taskMs = inject(TaskManagementService);
  private readonly taskMove = inject(TASK_MOVEMENT);
  private readonly messageModal = inject(MESSAGE_MODAL_API);
  private readonly tagMs = inject(TAG_MANAGEMENT);
  private readonly cssServices = inject(CSS_VARIABLE_API)
  private readonly dateService = inject(DateUtilsService);

  protected readonly TASK_STATUSES = TASK_STATUSES;
  protected readonly COLUMN_HEADER_COLOR = COLUMN_HEADER_COLOR;
  protected hasTasks = computed(() => this.taskMs.istasks().length > 0);
  protected hasFilteredTasks = computed(() => this.taskMs.filteredTasks().length > 0);
  protected searchTerm = computed(() => this.taskMs.searchTerm?.() ?? ''); // si existe
  protected hasActiveFilters = computed(() =>
    this.taskMs.selectedTags().length > 0 || this.searchTerm().length > 0
  );

  /** F14: resumen de resultados con singular/plural correcto («tarea» solo
   *  cuando hay exactamente un resultado). */
  protected readonly resultsSummary = computed(() => {
    const shown = this.taskMs.filteredTasks().length;
    const total = this.taskMs.istasks().length;
    return `Mostrando ${shown} de ${total} ${shown === 1 ? 'tarea' : 'tareas'}`;
  });

  @ViewChild('cardTasks', { static: true }) cardTasks!: ElementRef<HTMLDivElement>;

  bgColor!: string;

  isAddingTag = computed(() => this.tagMs.isAddingTag());

  /** F3: aviso inline de etiqueta duplicada para la plantilla del popover. */
  protected readonly duplicateTagWarning = computed(() => this.tagMs.duplicateTagWarning());

  clearDuplicateTagWarning(): void {
    this.tagMs.clearDuplicateTagWarning();
  }

  columns = computed(() => {
    const tasks = this.taskMs.filteredTasks() ?? [];
    return [
      { name: TASK_STATUSES[0], tasks: tasks.filter((t) => t.status === TASK_STATUSES[0]) },
      { name: TASK_STATUSES[1], tasks: tasks.filter((t) => t.status === TASK_STATUSES[1]) },
      { name: TASK_STATUSES[2], tasks: tasks.filter((t) => t.status === TASK_STATUSES[2]) },
    ];
  });

  statusLabel(status: string): string {
    return TASK_STATUS_LABELS[status] ?? status;
  }

  dragHandleTooltip(task: Task): string {
    return `↕️ Arrastra o usa ←→↑↓ para mover: ${task.title}`;
  }

  ngAfterViewInit() {
    this.bgColor = this.cssServices.getColorBackground(this.cardTasks);
  }

  ngOnInit() {
    this.taskMs.loadTasks();
  }

  openCreateTaskModal(status: string) {
    this.requestTask.requestData(status).subscribe((task) => {
      if (task !== null) {
        this.taskMs.createTask(task);
      }
    });
  }

  onTaskChange(newtext: string, task: Task, property: string) {
    // Solo se compara contra el valor actual de la propiedad editada: que el
    // nuevo texto coincida con la otra propiedad NO es un cambio nulo.
    const currentValue = property === 'title' ? task.title : task.description;
    if (newtext === currentValue) return;
    if (property === 'title') {
      task.title = newtext;
    } else {
      task.description = newtext;
    }
    this.taskMs.updateTask(task);
  }

  onDeleteTask(task: Task) {
    this.messageModal.openMessageModal(
      MESSAGE_WARNING.description(task.title),
      MESSAGE_WARNING.title,
      MESSAGE_WARNING.icon
    ).subscribe((request: boolean) => {
      if (request) {
        this.taskMs.deleteTask(task);
      }
    });
  }

  dropTasks(event: CdkDragDrop<Task[]>) {
    // El movimiento devuelve un plan de reordenación (ids, posiciones y estados).
    const plan = this.taskMove.moveTask(event);
    if (!plan || plan.length === 0) {
      return;
    }
    const movedTask = event.container.data[event.currentIndex];
    const newStatus = this.taskMove.getNewStatusTask(movedTask, this.columns());
    if (!newStatus) {
      return;
    }
    movedTask.status = newStatus;
    // El plan debe llevar el estado nuevo: el backend /reorder persiste
    // posición y estado de cada tarea de una sola vez.
    const planEntry = plan.find(i => i.id === movedTask.id);
    if (planEntry) {
      planEntry.status = newStatus;
    }
    // Se persiste el plan completo en una sola llamada (reordenación por lotes).
    this.taskMs.reorderTasks(plan);
  }

  onTagPopoverShown(task: Task): void {
    this.tagMs.TagPopoverShown(task);
  }

  addTagToTask(task: Task, input: HTMLInputElement): void {
    this.tagMs.addTagToTask(task, input);
  }

  onKeydown(event: KeyboardEvent, task: Task, colIndex: number, taskIndex: number): void {
    const columns = this.columns();
    const currentTasks = this.taskMs.istasks();

    const result = this.taskMove.handleKeydown(
      event,
      task,
      colIndex,
      taskIndex,
      columns,
      currentTasks
    );

    if (result.taskMoved && result.newTasks !== currentTasks) {
      this.taskMs.istasks.set(result.newTasks);
      // Se persiste el plan de reordenación; movedTask personaliza el toast.
      this.taskMs.reorderTasks(result.plan, result.movedTask);
      if (result.movedTask) {
        setTimeout(() => {
          const el = document.getElementById(String(result.movedTask!.id));
          if (el) el.focus();
        }, 0);
      }
    }
  }

  onDragHandleKeydown(event: KeyboardEvent, task: Task, colIndex: number, taskIndex: number): void {
    // El asa reutiliza la misma lógica de reordenación por teclado del <li> contenedor.
    this.onKeydown(event, task, colIndex, taskIndex);
    // Detiene la propagación para que el evento no burbujee hasta el <li>
    // y la tarea no se mueva dos veces con la misma pulsación.
    event.stopPropagation();
  }

  clearSearch() {
    this.taskMs.searchTasks('');
  }

  clearFilters() {
    this.taskMs.selectedTags.set([]);
  }

  /** F14: el botón «Limpiar» del contador borra búsqueda y etiquetas a la vez. */
  clearAllFilters(): void {
    this.clearSearch();
    this.clearFilters();
  }

  removeTagFromTask(task: Task, tag: Tag): void {
    this.tagMs.removeTagFromTask(task, tag)
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate) return false;
    return this.dateService.isOverdue(task.dueDate);
  }
}