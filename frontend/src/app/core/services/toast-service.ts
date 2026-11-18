import { Injectable, signal } from '@angular/core';
import { ToastInfo } from '../models/toast-info';
import { ToastApi } from '../models/toast-api';

@Injectable({
    providedIn: 'root'
})

export class ToastService implements ToastApi {
    private readonly _toasts = signal<ToastInfo[]>([]);
    readonly toasts = this._toasts.asReadonly();

    show(toast: ToastInfo) {
        this._toasts.update((toasts) => [...toasts, toast]);
    }

    remove(toast: ToastInfo) {
        this._toasts.update((toasts) => toasts.filter((t) => t !== toast));
    }

    clear() {
        this._toasts.set([]);
    }
}
