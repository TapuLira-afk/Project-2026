import { computed, inject, Injectable, signal } from '@angular/core';
import { HISTORY_API } from '../../shared/tokens/tokens';
import { TaskHistory } from '../models/task-history';
import { Task } from '../models/task';

@Injectable({
    providedIn: 'root'
})
export class HistoryManagementService {
    private readonly historyHttp = inject(HISTORY_API);
    // signal con todos los historiales
    isHistories = signal<TaskHistory[]>([]);
    searchTerm = signal<string>('');

    filteredHistories = computed(() => {
        const term = this.searchTerm().trim().toLowerCase();
        let histories = this.isHistories();

        if (term) {
            histories = histories.filter(h => h && this.searchInTaskHistory(h, term) === true);
        }



        return histories;
    });

    loadHistory(): void {
        this.historyHttp.getAllHistory().subscribe({
            next: (data) => this.isHistories.set(data),
            error: (err) => console.error('Error cargando historial', err)
        });

        console.log(this.isHistories())
    }

    searchTasks(search: string) {
        this.searchTerm.set(search);
    }

    // Métodos para crear, eliminar, etc. que actualicen la signal
    addHistory(history: TaskHistory): void {
        // ✅ Guardar siempre, sin filtro
        this.historyHttp.createHistory(history).subscribe({
            next: (response) => {
                this.isHistories.update(list => [response, ...list]);
            },
            error: (err) => console.error('Error al crear historial', err)
        });
    }

    deleteHistory(id: number): void {
        this.historyHttp.deleteHistory(id).subscribe({
            next: () => {
                this.isHistories.update(list => list.filter(h => h.id !== id));
            },
            error: (err) => {
                console.error('Error al borrar historial', err);
            }
        })
    }

    deleteHistoryForTask(taskId: number): void {
        this.historyHttp.deleteHistoryForTask(taskId).subscribe({
            next: () => {
                // ✅ Filtrar por taskId
                this.isHistories.update(list => list.filter(h => h.taskId !== taskId));
            },
            error: (err) => console.error('Error al borrar historial', err)
        });
    }

    clearAll(): void {
        this.historyHttp.deleteAllHistory().subscribe({
            next: () => {
                this.isHistories.set([]);
            },
            error: (err) => {
                console.error('Error al borrar todo el historial', err);
            }
        })
    }

    historyBuilder(task: Task, action: string): TaskHistory {
        const snapshot = {
            id: task.id!,
            title: task.title,
            description: task.description ?? null,
            version: task.version ?? 0,
            status: task.status,
            dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : null,
            tags: (task.tag ?? []).filter(t => t != null).map(t => t.name)
        };
        return { taskId: task.id!, action, actionDate: new Date().toISOString(), values: snapshot };
    }

    private searchInTaskHistory(history: TaskHistory, term: string): boolean {
        if (!history || !term) return false;
        const termLower = term.toLowerCase();

        // Campos de TaskHistory
        if (history.id?.toString().includes(termLower)) return true;
        if (history.taskId.toString().includes(termLower)) return true;
        if (history.action.toLowerCase().includes(termLower)) return true;
        if (history.actionDate.toLowerCase().includes(termLower)) return true;

        // Campos de TaskSnapshot (history.values)
        const snapshot = history.values;
        if (!snapshot) return false;

        if (snapshot.id.toString().includes(termLower)) return true;
        if (snapshot.title.toLowerCase().includes(termLower)) return true;
        if (snapshot.description?.toLowerCase().includes(termLower)) return true;
        if (snapshot.version.toString().includes(termLower)) return true;
        if (snapshot.status.toLowerCase().includes(termLower)) return true;
        if (snapshot.dueDate?.toLowerCase().includes(termLower)) return true;
        if (snapshot.tags && snapshot.tags.some(tag => tag.toLowerCase().includes(termLower))) return true;

        return false;
    }

}