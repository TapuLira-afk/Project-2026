import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  CHART_CONFIG_API,
  CSS_VARIABLE_API,
  EXPORT_API,
  HISTORY_API,
  MESSAGE_MODAL_API,
  REQUEST_TASK_DATA,
  SIDEBAR_API,
  TAG_API,
  TAG_MANAGEMENT,
  TASK_API,
  TASK_MOVEMENT,
  THEME_API,
  TOAST_API,
} from './shared/tokens/tokens';
import { TasksServices } from './core/services/tasks-services';
import { RequestTaskDataModalService } from './core/services/request-task-data-modal-service';
import { TaskMovementService } from './core/services/task-movement-service';
import { SidebarService } from './core/services/sidebar-service';
import { ThemeService } from './core/services/theme-service';
import { MessageModalService } from './core/services/message-modal-service';
import { ToastService } from './core/services/toast-service';
import { TagServices } from './core/services/tag-service';
import { TagManagementService } from './core/services/tag-management-service';
import { CssVariableService } from './core/services/css-variable-service';
import { ChartConfigService } from './core/services/chart-config-service';
import { HistoryService } from './core/services/history-service';
import { TaskExportService } from './core/services/task-print-services';
import { retryInterceptor } from './interceptors/retry.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([retryInterceptor])),
    { provide: REQUEST_TASK_DATA, useClass: RequestTaskDataModalService },
    { provide: TASK_API, useClass: TasksServices },
    { provide: TASK_MOVEMENT, useClass: TaskMovementService },
    { provide: SIDEBAR_API, useClass: SidebarService },
    { provide: THEME_API, useClass: ThemeService },
    { provide: MESSAGE_MODAL_API, useClass: MessageModalService },
    { provide: TOAST_API, useClass: ToastService },
    { provide: TAG_API, useClass: TagServices },
    { provide: TAG_MANAGEMENT, useClass: TagManagementService },
    { provide: CSS_VARIABLE_API, useClass: CssVariableService },
    { provide: CHART_CONFIG_API, useClass: ChartConfigService },
    { provide: HISTORY_API, useClass: HistoryService },
    { provide: EXPORT_API, useClass: TaskExportService }

  ],
};
