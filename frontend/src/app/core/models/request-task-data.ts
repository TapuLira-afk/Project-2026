import { Observable } from "rxjs";
import { Task } from "./task";

export interface RequestTaskData {
    requestData(initialStatus: string): Observable<Task | null>;
}
