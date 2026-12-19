import { Injectable, signal, computed, effect, PLATFORM_ID, RendererFactory2, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Theme, ThemeApi } from '../models/theme-api';

@Injectable({
    providedIn: 'root'
})
export class ThemeService implements ThemeApi {
    // Estado interno
    private readonly themeSignal = signal<Theme>('light');

    // Exposición pública (solo lectura)
    public readonly currentTheme = this.themeSignal.asReadonly();

    // effectiveTheme: en este caso es igual que currentTheme,
    // pero podrías extenderlo para soportar "system" en el futuro.
    public readonly effectiveTheme = computed(() => this.themeSignal());

    private readonly renderer = inject(RendererFactory2).createRenderer(null, null);
    private readonly document = inject(DOCUMENT);
    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    constructor() {
        // Inicializar el tema al arrancar
        this.initializeTheme();

        // Efecto que se dispara en cada cambio de tema
        effect(() => {
            const theme = this.themeSignal();
            this.applyTheme(theme);
            if (this.isBrowser) {
                localStorage.setItem('app-theme', theme);
            }
        });
    }

    /**
     * Lee el tema guardado o usa la preferencia del sistema.
     */
    private initializeTheme(): void {
        if (!this.isBrowser) return;
        const stored = localStorage.getItem('app-theme') as Theme | null;
        if (stored) {
            this.themeSignal.set(stored);
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.themeSignal.set(prefersDark ? 'dark' : 'light');
        }
    }

    /**
     * Aplica el tema al elemento <html>:
     * - data-bs-theme (para Bootstrap 5.3+)
     * - clases propias (light-theme / dark-theme)
     */
    private applyTheme(theme: Theme): void {
        const html = this.document.documentElement;
        this.renderer.setAttribute(html, 'data-bs-theme', theme);
        this.renderer.removeClass(html, 'light-theme');
        this.renderer.removeClass(html, 'dark-theme');
        this.renderer.addClass(html, `${theme}-theme`);
    }

    // ---------- Métodos de la interfaz ----------

    public toggleTheme(): void {
        const current = this.themeSignal();
        this.themeSignal.set(current === 'light' ? 'dark' : 'light');
    }

    public setTheme(theme: Theme): void {
        this.themeSignal.set(theme);
    }
}