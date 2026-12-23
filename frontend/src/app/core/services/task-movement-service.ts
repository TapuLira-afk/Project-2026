import { Injectable } from '@angular/core';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Task, ReorderItem } from '../models/task';
import { Column } from '../models/column';
import { TaskMovement } from '../models/task-movement';


@Injectable({
  providedIn: 'root',
})
export class TaskMovementService implements TaskMovement {

  /**
   * Ejecuta un movimiento de arrastrar y soltar y devuelve el plan de
   * reordenación resultante (ids, posiciones y estados). Las posiciones se
   * re-secuencian también sobre los objetos de tarea para mantener la señal
   * local coherente con lo que se persiste.
   */
  moveTask(event: CdkDragDrop<Task[]>): ReorderItem[] {
    const { previousContainer, container, previousIndex, currentIndex } = event;
    const plan: ReorderItem[] = [];

    // Añade una tarea al plan; las tareas sin id no se pueden persistir,
    // así que se omiten.
    const pushItem = (task: Task, position: number) => {
      if (task.id === undefined) return;
      plan.push({ id: task.id, position, status: task.status });
    };

    if (previousContainer === container) {
      // Reordenación dentro de la misma columna: CDK muta el array in situ.
      moveItemInArray(container.data, previousIndex, currentIndex);
      container.data.forEach((task, index) => {
        task.position = index;
        pushItem(task, index);
      });
      return plan;
    }

    // Movimiento entre columnas: se traslada la tarea y se re-secuencian
    // las posiciones tanto en el destino como en el origen.
    const movedTask = previousContainer.data[previousIndex];
    previousContainer.data.splice(previousIndex, 1);
    container.data.splice(currentIndex, 0, movedTask);

    movedTask.position = currentIndex;
    pushItem(movedTask, currentIndex);

    // Las tareas ya presentes en el destino se desplazan una posición.
    container.data.forEach((task, index) => {
      if (task === movedTask) return;
      task.position = index + 1;
      pushItem(task, index + 1);
    });

    // El origen se re-secuencia de forma inversa según el contrato del spec.
    for (let i = previousContainer.data.length - 1, position = 0; i >= 0; i--, position++) {
      previousContainer.data[i].position = position;
      pushItem(previousContainer.data[i], position);
    }

    return plan;
  }

  getNewStatusTask(task: Task, columns: Column[]): string | undefined {
    return columns.find(col => col.tasks?.find(t => t === task))?.name;
  }

  moveTaskWithinList(tasks: Task[], task: Task, direction: number): Task[] {
    const currentIndex = tasks.indexOf(task);
    if (currentIndex === -1) return tasks;
    const newIndex = currentIndex + direction;
    if (newIndex < 0 || newIndex >= tasks.length) return tasks;
    const updated = [...tasks];
    [updated[currentIndex], updated[newIndex]] = [updated[newIndex], updated[currentIndex]];
    return updated;
  }

  moveTaskToColumn(tasks: Task[], task: Task, newStatus: string): Task[] {
    const updatedTask = { ...task, status: newStatus };
    const filtered = tasks.filter(t => t.id !== task.id);
    let insertIndex = filtered.length;
    for (let i = filtered.length - 1; i >= 0; i--) {
      if (filtered[i].status === newStatus) {
        insertIndex = i + 1;
        break;
      }
    }
    const newList = [...filtered];
    newList.splice(insertIndex, 0, updatedTask);
    return newList;
  }

  handleKeydown(
    event: KeyboardEvent,
    task: Task,
    colIndex: number,
    taskIndex: number,
    columns: Column[],
    currentTasks: Task[]
  ): { newTasks: Task[]; taskMoved: boolean; movedTask?: Task; plan: ReorderItem[] } {
    // Validar índice de columna
    if (colIndex < 0 || colIndex >= columns.length) {
      return { newTasks: currentTasks, taskMoved: false, plan: [] };
    }

    const key = event.key;

    // Movimiento vertical: requiere que la tarea pertenezca a la columna
    // esperada (la validación de pertenencia solo aplica a ArrowUp/ArrowDown).
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const tasksInCol = columns[colIndex].tasks ?? [];
      // La validación de pertenencia (solo vertical) compara por id: las tareas
      // de las columnas y las de la señal pueden ser referencias distintas.
      if (taskIndex < 0 || taskIndex >= tasksInCol.length || tasksInCol[taskIndex].id !== task.id) {
        return { newTasks: currentTasks, taskMoved: false, plan: [] };
      }

      event.preventDefault();
      const direction = key === 'ArrowUp' ? -1 : 1;
      const newTasks = this.moveTaskWithinList(currentTasks, task, direction);
      const taskMoved = newTasks.indexOf(task) !== currentTasks.indexOf(task);

      // Re-secuenciar SIEMPRE produce un plan, incluso si la tarea no puede
      // moverse más (el gesto ya se ejecutó).
      const plan = this.buildReorderPlan(newTasks);
      return { newTasks, taskMoved, movedTask: taskMoved ? task : undefined, plan };
    }

    // Movimiento horizontal: cambia la columna (y por tanto el estado) de la
    // tarea; la validación de pertenencia no aplica.
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      const targetColIndex = key === 'ArrowLeft' ? colIndex - 1 : colIndex + 1;
      if (targetColIndex < 0 || targetColIndex >= columns.length) {
        return { newTasks: currentTasks, taskMoved: false, plan: [] };
      }

      const newStatus = columns[targetColIndex].name;
      const newTasks = this.moveTaskToColumn(currentTasks, task, newStatus);
      const movedTask = newTasks.find(t => t.id === task.id);
      const plan = this.buildReorderPlan(newTasks);
      return { newTasks, taskMoved: true, movedTask, plan };
    }

    // Cualquier otra tecla: se ignora y se devuelve la misma referencia.
    return { newTasks: currentTasks, taskMoved: false, plan: [] };
  }

  /**
   * Construye el plan de reordenación a partir de la lista resultante:
   * posición relativa dentro de cada estado (columna).
   */
  private buildReorderPlan(tasks: Task[]): ReorderItem[] {
    const counters: Record<string, number> = {};
    // Las tareas sin id no pueden persistirse: se omiten del plan.
    const withId = tasks.filter(
      (task): task is Task & { id: number } => task.id !== undefined
    );
    return withId.map(task => {
      const position = counters[task.status] ?? 0;
      counters[task.status] = position + 1;
      return { id: task.id, position, status: task.status };
    });
  }
}