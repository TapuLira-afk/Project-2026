import { ElementRef } from "@angular/core";

export interface CssVariableApi {
    getColorFromCSS(variableName: string): string;
    generateRandomColor(): string;
    generateRandomColors(count: number): string[];
    getColorBackground(element: ElementRef<HTMLDivElement>): string;
}
