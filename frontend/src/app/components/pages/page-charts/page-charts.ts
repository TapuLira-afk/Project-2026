import { Component, computed, inject, OnInit } from '@angular/core';
import { TasksChart } from "../../../core/components/tasks-chart/tasks-chart";
import { TaskManagementService } from '../../../core/services/task-management-service';
import { Navbar } from "../../../core/components/navbar/navbar";
import { Sidebar } from "../../../core/components/sidebar/sidebar";
import { NgbToastModule, NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { CHART_CONFIG_API, TAG_MANAGEMENT } from '../../../shared/tokens/tokens';

declare module 'chart.js' {
  interface PluginOptionsByType<TType> {
    background?: { color: string };
  }
}

@Component({
  selector: 'app-page-charts',
  imports: [TasksChart, Navbar, Sidebar, NgbToastModule, CommonModule, NgbTooltip],
  templateUrl: './page-charts.html',
  styleUrl: './page-charts.scss',
  standalone: true
})
export class PageCharts implements OnInit {
  private readonly taskMS = inject(TaskManagementService);
  private readonly tagsMS = inject(TAG_MANAGEMENT);
  private readonly chartConfig = inject(CHART_CONFIG_API);

  // --- Datos computados (contadores) ---
  protected totalTasks = computed(() => this.taskMS.istasks().length);
  protected tasks = computed(() => this.taskMS.istasks());

  protected dataTasksChart = computed(() => [
    this.taskMS.tasksToDoCount(),
    this.taskMS.tasksInProgressCount(),
    this.taskMS.tasksDoneCount()
  ]);

  // ✅ Nombres únicos de tags
  protected uniqueTagNames = computed(() => {
    const tags = this.tagsMS.isActiveTags();
    const names = tags.map(tag => tag.name);
    return [...new Set(names)]; // Elimina duplicados
  });

  protected totalTags = computed(() => this.uniqueTagNames().length);

  protected dataTagsChart = computed(() => {
    const uniqueNames = this.uniqueTagNames();
    const tasks = this.tasks();
    return uniqueNames.map(name => {
      return tasks.filter(task => task.tag?.some(t => t.name === name) ?? false).length;
    });
  });

  // --- Títulos ---
  protected readonly tittleTasksChart = "Gráfico Taskboard";
  protected readonly tittleTagsChart = "Distribución de tareas por tag";

  // --- Datos y opciones de gráficos usando el servicio ---
  public barData = computed(() =>
    this.chartConfig.getBarChartData(this.dataTasksChart(), 'Tasks')
  );

  public barOptions = computed(() =>
    this.chartConfig.getBarChartOptions(this.tittleTasksChart)
  );

  public doughnutData = computed(() =>
    this.chartConfig.getDoughnutChartData(
      this.uniqueTagNames(),
      this.dataTagsChart()
    )
  );

  public doughnutOptions = computed(() =>
    this.chartConfig.getDoughnutChartOptions(this.tittleTagsChart)
  );

  ngOnInit(): void {
    this.taskMS.loadTasks();
  }
}