import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { HistoryManagementService } from '../../services/history-management-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TASK_STATUSES, TASK_STATUS_LABELS, HISTORY_ACTION_LABELS } from '../../../shared/constants/constants';
import { NgbPopoverModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';


@Component({
  selector: 'app-history-list',
  imports: [CommonModule,
    FormsModule, NgbTooltipModule,
    NgbPopoverModule],
  templateUrl: './history-list.html',
  styleUrl: './history-list.scss',
})
export class HistoryList implements OnInit {
  readonly historyMS = inject(HistoryManagementService);
  readonly TASK_STATUSES = TASK_STATUSES;
  readonly HISTORY_ACTION_LABELS = HISTORY_ACTION_LABELS;

  actionLabel(action: string): string {
    if (action.startsWith('Add Tag: ')) {
      return `${HISTORY_ACTION_LABELS['Add Tag']}: ${action.slice('Add Tag: '.length)}`;
    }
    if (action.startsWith('Delete Tag: ')) {
      return `${HISTORY_ACTION_LABELS['Delete Tag']}: ${action.slice('Delete Tag: '.length)}`;
    }
    return HISTORY_ACTION_LABELS[action] ?? action;
  }

  statusLabel(status: string): string {
    return TASK_STATUS_LABELS[status] ?? status;
  }

  // Señales de filtro
  filterId = signal('');
  filterTaskId = signal('');
  filterAction = signal('');
  filterActionDate = signal('');   // formato YYYY-MM-DDTHH:mm
  filterTitle = signal('');
  filterDescription = signal('');
  filterDueDate = signal('');      // formato YYYY-MM-DD
  filterStatus = signal('');
  filterTags = signal('');

  histories = computed(() => this.historyMS.filteredHistories() ?? []);

  filteredHistories = computed(() => {
    const idTerm = this.filterId().toLowerCase();
    const taskIdTerm = this.filterTaskId().toLowerCase();
    const action = this.filterAction();
    const actionDateTerm = this.filterActionDate(); // YYYY-MM-DDTHH:mm
    const titleTerm = this.filterTitle().toLowerCase();
    const descriptionTerm = this.filterDescription().toLowerCase();
    const dueDateTerm = this.filterDueDate();       // YYYY-MM-DD
    const status = this.filterStatus();
    const tagsTerm = this.filterTags().toLowerCase();

    return this.histories().filter(h => {
      const matchesId = !idTerm || h.id?.toString().includes(idTerm);
      const matchesTaskId = !taskIdTerm || h.taskId.toString().includes(taskIdTerm);
      const matchesAction = !action || h.action.startsWith(action);

      // Fecha de acción: comparar fecha y hora exacta
      const matchesActionDate = !actionDateTerm ||
        this.formatDateTimeLocal(h.actionDate) === actionDateTerm;

      const matchesTitle = !titleTerm || h.values.title.toLowerCase().includes(titleTerm);
      const matchesDescription = !descriptionTerm || h.values.description?.toLowerCase().includes(descriptionTerm);

      // Fecha límite: comparar solo fecha
      const matchesDueDate = !dueDateTerm ||
        this.formatDateForComparison(h.values.dueDate!) === dueDateTerm;

      const matchesStatus = !status || h.values.status === status;
      const tagsStr = (h.values.tags || []).join(', ').toLowerCase();
      const matchesTags = !tagsTerm || tagsStr.includes(tagsTerm);

      return matchesId && matchesTaskId && matchesAction && matchesActionDate &&
        matchesTitle && matchesDescription && matchesDueDate && matchesStatus && matchesTags;
    });
  });

  ngOnInit(): void {
    this.historyMS.loadHistory();
  }

  clearFilters(): void {
    this.filterId.set('');
    this.filterTaskId.set('');
    this.filterAction.set('');
    this.filterActionDate.set('');
    this.filterTitle.set('');
    this.filterDescription.set('');
    this.filterDueDate.set('');
    this.filterStatus.set('');
    this.filterTags.set('');
  }

  clearFilterField(type: string): void {
    switch (type) {
      case 'id': this.filterId.set(''); break;
      case 'taskId': this.filterTaskId.set(''); break;
      case 'action': this.filterAction.set(''); break;
      case 'actionDate': this.filterActionDate.set(''); break;
      case 'title': this.filterTitle.set(''); break;
      case 'description': this.filterDescription.set(''); break;
      case 'dueDate': this.filterDueDate.set(''); break;
      case 'status': this.filterStatus.set(''); break;
      case 'tags': this.filterTags.set(''); break;
    }
  }

  updateFilter(type: string, value: string): void {
    switch (type) {
      case 'id': this.filterId.set(value); break;
      case 'taskId': this.filterTaskId.set(value); break;
      case 'action': this.filterAction.set(value); break;
      case 'actionDate': this.filterActionDate.set(value); break;
      case 'title': this.filterTitle.set(value); break;
      case 'description': this.filterDescription.set(value); break;
      case 'dueDate': this.filterDueDate.set(value); break;
      case 'status': this.filterStatus.set(value); break;
      case 'tags': this.filterTags.set(value); break;
    }
  }
  // Formatea una fecha a "YYYY-MM-DD"
  private formatDateForComparison(date: string | Date): string {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Formatea una fecha a "YYYY-MM-DDTHH:mm" (para datetime-local)
  private formatDateTimeLocal(date: string | Date): string {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }
}