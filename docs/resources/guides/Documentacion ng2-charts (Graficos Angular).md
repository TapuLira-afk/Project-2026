---
tags:
  - ng2-charts
  - chartjs
  - angular
  - graficos
  - html
  - typescritp
  - scss
  - frontend
fecha: 2026-08-29
notas:
---
## 1. Introducción a ng2-charts

**ng2-charts** es una librería que proporciona directivas para Angular basadas en **Chart.js**, permitiendo crear gráficos de forma reactiva y sencilla.

### ¿Qué necesitas saber?

*   Existe **una única directiva** llamada `baseChart` que se usa en un elemento `<canvas>`.
*   Soporta **8 tipos de gráficos**: `line`, `bar`, `radar`, `pie`, `polarArea`, `doughnut`, `bubble` y `scatter`.
*   La configuración se realiza mediante **inputs** (`data`, `options`, `type`, etc.) que se vinculan desde el componente.

---

## 2. Instalación y configuración inicial

### Instalación con Angular CLI (recomendado)

```bash
ng add ng2-charts
```

Este comando instalará automáticamente las dependencias necesarias y actualizará tu configuración.

### Instalación manual

Si prefieres hacerlo manualmente:

```bash
npm install ng2-charts --save
npm install chart.js --save   # peer dependency
```

### Configuración en un componente standalone

En tu componente (o en `main.ts`), debes importar la directiva y proporcionar los controladores de Chart.js:

```typescript
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';

// En main.ts (configuración global)
bootstrapApplication(AppComponent, {
  providers: [
    provideCharts(withDefaultRegisterables())
  ]
});
```

En el componente donde uses el gráfico:

```typescript
import { BaseChartDirective } from 'ng2-charts';

@Component({
  standalone: true,
  imports: [BaseChartDirective],
  // ...
})
```

---

## 3. La directiva `baseChart`: propiedades principales

La directiva se coloca sobre un elemento `<canvas>` y recibe las siguientes propiedades:

| Propiedad | Tipo | Descripción |
|-----------|------|-------------|
| `type` | `ChartType` | Tipo de gráfico: `'bar'`, `'line'`, `'doughnut'`, etc. |
| `data` | `ChartData<TType>` | Datos del gráfico (labels + datasets) |
| `options` | `ChartOptions<TType>` | Opciones de configuración (ejes, plugins, etc.) |
| `legend` | `boolean` | (obsoleto) Muestra la leyenda |
| `plugins` | `any[]` | Plugins adicionales de Chart.js |

**Ejemplo básico:**

```html
<canvas baseChart
        [data]="barData"
        [options]="barOptions"
        [type]="'bar'">
</canvas>
```

---

## 4. Estructura de datos: `ChartData`

El tipo `ChartData<TType>` es la estructura que contiene los datos del gráfico.

### Para gráficos de barras (`'bar'`):

```typescript
import { ChartData } from 'chart.js';

const barData: ChartData<'bar'> = {
  labels: ['To Do', 'In Progress', 'Done'],
  datasets: [{
    label: 'Tasks',
    data: [5, 3, 7],
    backgroundColor: ['#ff6b6b', '#feca57', '#48dbfb'],
    borderWidth: 0
  }]
};
```

### Para gráficos doughnut (`'doughnut'`):

```typescript
const doughnutData: ChartData<'doughnut'> = {
  labels: ['Tag A', 'Tag B', 'Tag C'],
  datasets: [{
    data: [10, 20, 15],
    backgroundColor: ['#ff6b6b', '#feca57', '#48dbfb'],
    borderWidth: 0
  }]
};
```

---

## 5. Opciones de configuración: `ChartOptions`

Las opciones permiten personalizar la apariencia y el comportamiento del gráfico.

### Opciones comunes para gráficos de barras

En tu `ChartConfigService` tienes:

```typescript
getBarChartOptions(title: string): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { boxWidth: 0, boxHeight: 0, padding: 0, color: primaryColor }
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
```

**Desglose:**

* `responsive: true` → el gráfico se adapta al contenedor.
* `maintainAspectRatio: false` → permite controlar la altura con CSS.
* `plugins.legend` → configura la leyenda (oculta los cuadros de color con `boxWidth: 0`).
* `plugins.title` → muestra un título con el color primario.
* `scales.x` / `scales.y` → personaliza ejes, colores, grid y formato de números.

### Opciones para gráficos doughnut

```typescript
getDoughnutChartOptions(title: string): ChartOptions<'doughnut'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { boxWidth: 12, padding: 10, color: primaryColor }
      },
      title: {
        display: true,
        text: title,
        color: primaryColor
      }
    },
    cutout: '60%'   // equivalente a cutoutPercentage: 60
  };
}
```

**Desglose:**

* `cutout: '60%'` → define el tamaño del agujero central (para doughnut).
* `legend.position: 'right'` → coloca la leyenda a la derecha.
* `legend.labels.boxWidth` y `padding` → controlan el tamaño y espaciado de los items.

---

## 6. El componente `TasksChart`: envoltura reutilizable

El componente `TasksChart` actúa como una **envoltura reutilizable** para cualquier gráfico.

### Código completo

```typescript
import { Component, Input, SimpleChanges, ViewChild } from '@angular/core';
import { ChartData, ChartOptions, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-tasks-chart',
  imports: [BaseChartDirective],
  templateUrl: './tasks-chart.html',
  styleUrl: './tasks-chart.scss',
})
export class TasksChart {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  @Input() data: ChartData = { labels: [], datasets: [] };
  @Input() options: ChartOptions = {};
  @Input() type: ChartType = 'bar';
  @Input() height: string = '400px';
  @Input() showLegend: boolean = true;
  @Input() refreshTrigger: number = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['options'] || changes['type'] || changes['refreshTrigger']) {
      if (this.chart) {
        this.chart.update();  // actualización forzada
      }
    }
  }
}
```

### Plantilla HTML

```html
<div class="card shadow-sm">
  <div class="card-body bg-charts">
    <div class="bg-charts" [style.height]="height">
      <canvas baseChart
              [data]="data"
              [options]="options"
              [type]="type">
      </canvas>
    </div>
  </div>
</div>
```

### Estilos SCSS

```scss
.bg-charts {
  background-color: var(--bs-body-bg);
}
canvas {
  filter: drop-shadow(4px 4px 6px rgba(0, 0, 0, 0.3));
}
```

### Explicación detallada

1. **`@ViewChild(BaseChartDirective)`** → obtiene una referencia a la instancia de la directiva para poder llamar a métodos como `update()`.

2. **`ngOnChanges`** → detecta cambios en los inputs y fuerza una actualización del gráfico cuando sea necesario.

3. **Inputs**:
   - `data`, `options`, `type` → se pasan directamente al canvas.
   - `height` → controla la altura del contenedor.
   - `refreshTrigger` → permite forzar actualizaciones desde el padre.

4. **Estilo** → el `drop-shadow` da un efecto de sombra al canvas.

---

## 7. El servicio `ChartConfigService`: centralización de la configuración

Este servicio centraliza toda la lógica de creación de datos y opciones, aplicando los colores del tema CSS.

### Inyección de dependencias

```typescript
@Injectable({ providedIn: 'root' })
export class ChartConfigService implements ChartConfigApi {
  private readonly cssVS = inject(CSS_VARIABLE_API);
  // ...
}
```

### Método `getBarChartData`

```typescript
getBarChartData(data: number[], label: string = 'Tasks'): ChartData<'bar'> {
  const colors = [
    this.cssVS.getColorFromCSS('--col-color-to-do'),
    this.cssVS.getColorFromCSS('--col-color-in-progress'),
    this.cssVS.getColorFromCSS('--col-color-done'),
  ];
  return {
    labels: TASK_STATUSES.slice(),
    datasets: [{
      label,
      data,
      backgroundColor: colors,
      borderWidth: 0,
    }]
  };
}
```

**Función**: construye un objeto `ChartData<'bar'>` con:
- `labels`: los estados de las tareas (To Do, In Progress, Done).
- `datasets[0].data`: los valores numéricos.
- `backgroundColor`: colores obtenidos desde variables CSS.
- `borderWidth: 0`: elimina el borde de las barras.

### Método `getDoughnutChartData`

```typescript
getDoughnutChartData(labels: string[], data: number[], colors?: string[]): ChartData<'doughnut'> {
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
```

**Función**: construye un objeto `ChartData<'doughnut'>` con:
- `labels`: nombres de los tags únicos.
- `datasets[0].data`: cantidad de tareas por tag.
- `backgroundColor`: colores proporcionados o generados aleatoriamente.

---

## 8. El componente `PageCharts`: integración final

Este componente orquesta los datos y los pasa al `TasksChart`.

### Datos computados con signals

```typescript
protected totalTasks = computed(() => this.taskMS.istasks().length);
protected tasks = computed(() => this.taskMS.istasks());

protected dataTasksChart = computed(() => [
  this.taskMS.tasksToDoCount(),
  this.taskMS.tasksInProgressCount(),
  this.taskMS.tasksDoneCount()
]);

protected uniqueTagNames = computed(() => {
  const tags = this.tagsMS.isActiveTags();
  const names = tags.map(tag => tag.name);
  return [...new Set(names)];
});

protected dataTagsChart = computed(() => {
  const uniqueNames = this.uniqueTagNames();
  const tasks = this.tasks();
  return uniqueNames.map(name => {
    return tasks.filter(task => task.tag?.some(t => t.name === name) ?? false).length;
  });
});
```

### Datos y opciones de los gráficos

```typescript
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
```

### Plantilla HTML

```html
<app-navbar></app-navbar>

<main class="container">
  <div class="row g-4 justify-content-center">
    <section class="col-lg-6 col-md-12 d-flex">
      <div class="card w-100 shadow-sm">
        <div class="card-header bg-primary text-white">
          <h2 class="fs-5 fw-bold mb-0">
            <i class="bi bi-bar-chart me-2"></i>Estadísticas de tareas
          </h2>
          <span class="badge bg-light text-dark rounded-pill"
                [ngbTooltip]="'Total de tareas: ' + totalTasks()">
            {{ totalTasks() }}
          </span>
        </div>
        <div class="card-body p-3">
          <app-tasks-chart
            [data]="barData()"
            [options]="barOptions()"
            [type]="'bar'">
          </app-tasks-chart>
        </div>
      </div>
    </section>

    <section class="col-lg-6 col-md-12 d-flex">
      <div class="card w-100 shadow-sm">
        <div class="card-header bg-primary text-white">
          <h2 class="fs-5 fw-bold mb-0">
            <i class="bi bi-pie-chart me-2"></i>Estadísticas de tags
          </h2>
          <span class="badge bg-light text-dark rounded-pill"
                [ngbTooltip]="'Total de tags: ' + totalTags()">
            {{ totalTags() }}
          </span>
        </div>
        <div class="card-body p-3">
          <app-tasks-chart
            [data]="doughnutData()"
            [options]="doughnutOptions()"
            [type]="'doughnut'">
          </app-tasks-chart>
        </div>
      </div>
    </section>
  </div>
</main>

<app-sidebar></app-sidebar>
```

---

## 9. Flujo de datos resumido

```
TaskManagementService / TAG_MANAGEMENT
         ↓ (signals)
    PageCharts (datos computados)
         ↓ (llamada a métodos)
   ChartConfigService (genera ChartData y ChartOptions)
         ↓ (binding)
     TasksChart (componente envoltura)
         ↓ (inputs)
   canvas[baseChart] (directiva ng2-charts)
         ↓
      ¡Gráfico renderizado!
```

---

