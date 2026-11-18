import { Injectable } from "@angular/core";

@Injectable(
    { providedIn: 'root' }
)
export class DateUtilsService {
    isOverdue(dueDate: string | Date): boolean {
        if (!dueDate) return false;
        const due = new Date(dueDate);
        const today = new Date();
        due.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        return due < today;
    }
}