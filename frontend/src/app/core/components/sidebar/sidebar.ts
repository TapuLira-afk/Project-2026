import { AfterViewInit, Component, computed, ElementRef, inject, OnDestroy, ViewChild } from '@angular/core';
import { TaskManagementService } from '../../services/task-management-service';
import { EXPORT_API, SIDEBAR_API, TOAST_API } from '../../../shared/tokens/tokens';
import { TOAST_MESSAGES } from '../../../shared/constants/constants';
import { ToastInfo } from '../../models/toast-info';
import { NgbPopoverModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-sidebar',
  imports: [NgbTooltipModule,
    NgbPopoverModule, RouterLink],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  standalone: true
})
export class Sidebar implements AfterViewInit, OnDestroy {
  @ViewChild('offcanvasElement') offcanvasElement!: ElementRef<HTMLDivElement>;
  private readonly sidebarService = inject(SIDEBAR_API);
  private readonly taskMs = inject(TaskManagementService);
  private readonly toastService = inject(TOAST_API);
  private readonly exportService = inject(EXPORT_API);

  tasksDoneCount = computed(() => this.taskMs.tasksDoneCount());

  ngAfterViewInit(): void {
    this.sidebarService.initialize(this.offcanvasElement.nativeElement);
  }

  exportTasks() {
    this.exportService.exportAllTasks().subscribe({
      next: (blob) => this.exportService.downloadFile(blob, 'tareas.csv'),
      error: (err) => console.error('Error inesperado', err)
    });
  }

  cleanDoneTasks() {
    const numTasksDone = this.taskMs.tasksDoneCount();
    if (numTasksDone <= 0) { return }

    const msg = TOAST_MESSAGES.DELETE_TASKS;
    const toast_msg: ToastInfo = {
      header: msg.header,
      body: msg.bodyTemplate(numTasksDone),
      delay: msg.delay,
      classname: msg.classname,
      icon: msg.icon
    }

    this.taskMs.cleanDoneTasks();

    this.toastService.show(toast_msg);
  }

  drop() {
    this.sidebarService.close();
  }

  ngOnDestroy(): void {
    this.sidebarService.dispose();
  }
}
