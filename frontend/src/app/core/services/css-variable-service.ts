import { ElementRef, Injectable } from "@angular/core";
import { CssVariableApi } from "../models/css-variable-api";

@Injectable({
    providedIn: 'root',
})
export class CssVariableService implements CssVariableApi {
    getColorFromCSS(variableName: string): string {
        return getComputedStyle(document.documentElement)
            .getPropertyValue(variableName)
            .trim() || '#000000';
    }

    generateRandomColor(): string {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

    // Genera un array de colores aleatorios de longitud 'count'
    generateRandomColors(count: number): string[] {
        return Array.from({ length: count }, () => this.generateRandomColor());
    }

    getColorBackground(element: ElementRef<HTMLDivElement> | undefined): string {
        if (!element?.nativeElement) {
            return '#000000';
        }

        const elementNative = element.nativeElement;
        return window.getComputedStyle(elementNative).backgroundColor;
    }
}
