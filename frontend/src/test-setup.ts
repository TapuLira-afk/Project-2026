import '@angular/compiler';
import '@analogjs/vitest-angular/setup-snapshots';
import '@analogjs/vitest-angular/setup-serializers';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { vi } from 'vitest';

// Polyfill mínimo de $localize: los componentes compilados de ng-bootstrap
// (p. ej. NgbToast) lo usan para sus textos i18n y no está definido en el
// entorno de tests de jsdom.
if (!(globalThis as { $localize?: unknown }).$localize) {
    (globalThis as unknown as { $localize: unknown }).$localize =
        (strings: TemplateStringsArray | string[], ...interpolations: unknown[]) =>
            String.raw({ raw: strings as string[] }, ...interpolations);
}

setupTestBed({ browserMode: true });

// Mock de window.matchMedia para jsdom
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});