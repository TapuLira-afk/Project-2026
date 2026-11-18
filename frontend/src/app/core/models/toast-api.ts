import { Signal } from "@angular/core";
import { ToastInfo } from "./toast-info";

export interface ToastApi {
    readonly toasts: Signal<ToastInfo[]>;
    show(toast: ToastInfo): void;
    remove(toast: ToastInfo): void;
    clear(): void;
}
