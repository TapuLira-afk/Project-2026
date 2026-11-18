import { Observable } from "rxjs";

export interface SidebarApi {
    initialize(offcanvasElement: HTMLDivElement,
        options?: bootstrap.Offcanvas.Options): void;
    open(): void
    close(): void;
    dispose(): void;
    offcanvasAction$: Observable<'open' | 'close'>;

}
