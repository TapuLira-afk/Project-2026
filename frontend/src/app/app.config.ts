import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { REQUEST_TASK_DATA, TASK_API } from './shared/tokens/tokens';
import { TasksServices } from './core/services/tasks-services';
import { RequestTaskDataModalService } from './core/services/request-task-data-modal-service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch()),
    { provide: REQUEST_TASK_DATA, useClass: RequestTaskDataModalService },
    { provide: TASK_API, useClass: TasksServices },
  ],
};
