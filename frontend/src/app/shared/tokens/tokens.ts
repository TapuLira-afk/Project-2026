import { InjectionToken } from "@angular/core";
import { RequestTaskData } from "../../core/models/request-task-data";
import { TasksApi } from "../../core/models/tasks-api";

export const REQUEST_TASK_DATA = new InjectionToken<RequestTaskData>('RequestTaskData');
export const TASK_API = new InjectionToken<TasksApi>('TasksApi');

