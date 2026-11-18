import { Signal } from "@angular/core";

export type Theme = 'light' | 'dark';

export interface ThemeApi {
    readonly currentTheme: Signal<Theme>;
    readonly effectiveTheme: Signal<Theme>;

    toggleTheme(): void;
    setTheme(theme: Theme): void
}