import { ChartData, ChartOptions } from "chart.js";

export interface ChartConfigApi {
    getBarChartData(
        data: number[],
        label: string,
    ): ChartData<'bar'>;
    getBarChartOptions(
        title: string
    ): ChartOptions<'bar'>;
    getDoughnutChartData(
        labels: string[],
        data: number[],
        colors?: string[]
    ): ChartData<'doughnut'>;
    getDoughnutChartOptions(
        title: string
    ): ChartOptions<'doughnut'>;
}
