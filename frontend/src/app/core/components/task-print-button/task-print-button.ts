import { Component, HostBinding, inject, Input, ViewChild } from '@angular/core';
import { NgbPopover, NgbPopoverModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { EXPORT_API } from '../../../shared/tokens/tokens';
import { HttpErrorResponse } from '@angular/common/http';
import { TASK_STATUS_LABELS } from '../../../shared/constants/constants';

@Component({
  selector: 'app-task-print-button',
  imports: [NgbTooltipModule,
    NgbPopoverModule],
  templateUrl: './task-print-button.html',
  styleUrl: './task-print-button.scss',
})
export class TaskPrintButton {
  private readonly exportService = inject(EXPORT_API);

  @Input() typePrint: 'onExportAll' | 'onExportById' | 'onExportByStatus' = 'onExportAll';
  @Input() taskId?: number;
  @Input() status?: string;

  statusLabel(): string {
    return this.status ? (TASK_STATUS_LABELS[this.status] ?? this.status) : '';
  }
  @HostBinding('style.--color')
  @Input() color?: string = '#000000';

  @ViewChild('exportPopover') exportPopover!: NgbPopover;


  onConfirmExport(): void {
    switch (this.typePrint) {
      case 'onExportAll':
        this.onExportAll();
        break;
      case 'onExportById':
        if (this.taskId != null) this.onExportById(this.taskId);
        break;
      case 'onExportByStatus':
        if (this.status) this.onExportByStatus(this.status);
        break;
    }
    this.exportPopover.close();
  }

  onExportAll(): void {
    this.exportService.exportAllTasks().subscribe({
      next: (blob) => this.exportService.downloadFile(blob, 'tareas.csv'),
      error: (err) => this.handleError(err)
    });
  }

  onExportById(id: number): void {
    this.exportService.exportTaskById(id).subscribe({
      next: (blob) => this.exportService.downloadFile(blob, `tarea_${id}.csv`),
      error: (err) => this.handleError(err)
    });
  }

  onExportByStatus(status: string): void {
    this.exportService.exportTasksByStatus(status).subscribe({
      next: (blob) => this.exportService.downloadFile(blob, `tareas_${status.toLowerCase()}.csv`),
      error: (err) => this.handleError(err)
    });
  }

  closePopover(): void {
    this.exportPopover.close();
  }

  private handleError(error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      console.error(`Error ${error.status}: ${error.message}`);
    } else {
      console.error('Error inesperado', error);
    }
  }
}