import { inject, Injectable } from "@angular/core";
import { ChartData, ChartOptions } from "chart.js";
import { CSS_VARIABLE_API } from "../../shared/tokens/tokens";
import { TASK_STATUSES, TASK_STATUS_LABELS } from "../../shared/constants/constants";
import { ChartConfigApi } from "../models/chart-config-api";

@Injectable({
    providedIn: 'root',
})
export class ChartConfigService implements ChartConfigApi {
    private readonly cssVS = inject(CSS_VARIABLE_API);

    // --- Configuración del gráfico de barras (Taskboard) ---
    getBarChartData(
        data: number[],
        label: string = 'Tasks'
    ): ChartData<'bar'> {
        const colors = [
            this.cssVS.getColorFromCSS('--col-color-to-do'),
            this.cssVS.getColorFromCSS('--col-color-in-progress'),
            this.cssVS.getColorFromCSS('--col-color-done'),
        ];
        return {
            labels: TASK_STATUSES.map((s) => TASK_STATUS_LABELS[s]),
            datasets: [{
                label,
                data,
                backgroundColor: colors,
                borderWidth: 0,
            }]
        };
    }

    getBarChartOptions(
        title: string
    ): ChartOptions<'bar'> {
        const primaryColor = this.cssVS.getColorFromCSS('--color-primary');
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        boxWidth: 0,
                        boxHeight: 0,
                        padding: 0,
                        color: primaryColor
                    }
                },
                title: {
                    display: true,
                    text: title,
                    color: primaryColor
                }
            },
            locale: 'es-ES',
            scales: {
                x: {
                    ticks: { color: primaryColor },
                    border: { color: primaryColor, width: 1 },
                    grid: { display: false, offset: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        callback: (value) => Number.isInteger(value) ? value : '',
                        color: primaryColor
                    },
                    border: { color: primaryColor, width: 1 }
                }
            }
        };
    }

    // --- Configuración del gráfico circular (Tags) ---
    getDoughnutChartData(
        labels: string[],
        data: number[],
        colors?: string[]
    ): ChartData<'doughnut'> {
        const bgColors = colors ?? this.cssVS.generateRandomColors(labels.length);
        return {
            labels,
            datasets: [{
                data,
                backgroundColor: bgColors,
                borderWidth: 0,
            }]
        };
    }

    getDoughnutChartOptions(
        title: string
    ): ChartOptions<'doughnut'> {
        const primaryColor = this.cssVS.getColorFromCSS('--color-primary');
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 12,
                        padding: 10,
                        color: primaryColor
                    }
                },
                title: {
                    display: true,
                    text: title,
                    color: primaryColor
                }
            },
            cutout: '60%'
        };
    }
}

