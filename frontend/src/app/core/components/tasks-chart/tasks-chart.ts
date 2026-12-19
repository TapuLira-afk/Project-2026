import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ChartData, ChartOptions, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-tasks-chart',
  imports: [BaseChartDirective],
  templateUrl: './tasks-chart.html',
  styleUrl: './tasks-chart.scss',
})
export class TasksChart implements OnChanges {
  // Referencia al gráfico para poder actualizarlo manualmente
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  // --- Inputs principales ---
  @Input() data: ChartData = { labels: [], datasets: [] };
  @Input() options: ChartOptions = {};
  @Input() type: ChartType = 'bar';  // 'bar', 'line', 'pie', etc.
  @Input() height: string = '400px'; // Altura del contenedor

  // --- Opcional: leyenda y plugins ---
  @Input() showLegend: boolean = true;

  // --- Opcional: si quieres permitir actualización forzada ---
  @Input() refreshTrigger: number = 0;

  // Se ejecuta cada vez que cambia algún input
  ngOnChanges(changes: SimpleChanges): void {
    // Si cambian los datos, las opciones o el tipo, actualizamos el gráfico
    if (changes['data'] || changes['options'] || changes['type'] || changes['refreshTrigger']) {
      // El gráfico se actualiza automáticamente por el binding, pero a veces es necesario forzar
      if (this.chart) {
        this.chart.update();
      }
    }
  }
}