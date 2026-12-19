import { Injectable } from '@angular/core';
import { SidebarApi } from '../models/sidebar-api';
import { Subject, Subscription } from 'rxjs';
import * as bootstrap from 'bootstrap';


@Injectable({
    providedIn: 'root'
})
export class SidebarService implements SidebarApi {
    private readonly offcanvasAction = new Subject<'open' | 'close'>();
    private offcanvasInstance: bootstrap.Offcanvas | null = null;
    private subscription: Subscription = new Subscription();
    offcanvasAction$ = this.offcanvasAction.asObservable();

    initialize(offcanvasElement: HTMLDivElement,
        options?: bootstrap.Offcanvas.Options): void {
        if (this.offcanvasInstance) {
            this.dispose(); // Limpia instancia previa si existe
        }

        this.offcanvasInstance = new bootstrap.Offcanvas(offcanvasElement, {
            backdrop: true,
            keyboard: true,
        });

        this.subscription = this.offcanvasAction$.subscribe(action => {
            if (action === 'open') {
                this.offcanvasInstance?.show();
            }
            if (action === 'close') {
                this.offcanvasInstance?.hide();
            }
        });
    }

    open() {
        this.offcanvasAction.next('open');
    }

    close() {
        this.offcanvasAction.next('close');
    }

    dispose() {
        this.subscription.unsubscribe();
        this.offcanvasInstance?.dispose();
        this.offcanvasInstance = null;
    }
}
