---
tags:
  - cdk
  - angular
  - html
  - typescritp
  - programacion
fecha: 2026-07-25
notas:
---
---
## Crear objetos arrastrables entre columnas (drag & drop) Forma automatica

### **Ejemplo html:**
```html
<div class="container">
    <div cdkDropListGroup class="row">

        <div class="col-12 d-flex flex-row justify-content-around">

            @for (col of columns(); track $index) {
            <div class="card col-4">
                <div class="card-header bg-secondary text-white fs-2">{{ col.name }}</div>
                <div cdkDropList class="card-body" [cdkDropListData]="col.tasks"
                    (cdkDropListDropped)="dropTasks($event)">
                    @for (task of col.tasks; track task.id) {
                    <div cdkDrag class="shadow-sm p-3 mb-5 bg-body rounded-3">
                        <h3 class="fs-3 fw-bold">{{ task.title}}</h3>
                        <p class="fw-light">{{task.description}}</p>
                    </div>
                    }
                    <button type="button" class="btn btn-primary" (click)="openCreateTaskModal(col.name)">
                        + Nueva Tarea
                    </button>
                </div>
            </div>
            }

        </div>
    </div>
</div>
```

- cdkDropListGroup: Añadimos esta etiqueta para crear el grupo de las diferentes listas donde se van a poder mover los objetos.
- cdkDropList: Añadimos esta etiqueta para distinguir las diferentes listas. 
	- cdkDropListData: En esta propiedad debe añadirse el array de los objetos que se quieres mover entre las listas
	- cdkDropListDropped: En esta propiedad se añade el método que va a permitir mover los objetos entre listas.
- cdkDrag: Añadimos esta etiqueta para distinguir los diferentes objetos que se van a poder mover.

### Ejemplo Ts:
```ts
  dropTasks(event: CdkDragDrop<Task[]>) {
    // Si es la misma columna, solo reordenar
    if (event.previousContainer === event.container) { // Comprobamos el antiguo contenedor con el nuevo
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex); // Permite mover el objeto entre posiciones de la lista donde se encuentre
      return;
    }

    // Transferir entre columnas
    transferArrayItem(
      event.previousContainer.data, // Objeto previo que se va a mover
      event.container.data, // Objetto movido a la nueva lista
      event.previousIndex, // Indice antiguo del objeto
      event.currentIndex // Indice nuevo del objeto
    );
	
    const movedTask = event.container.data[event.currentIndex]; // Recoger el objeto que se esta moviendo

    const newStatus = this.columns().find( // Recogemos el estado/nombre de la columna del objeto movido
      col => col.tasks === event.container.data
    )?.name;

    if (!newStatus) { // Si no hay nuevo estado sale del metodo y no se actualiza
      return;
    }

    movedTask.status = newStatus; // Actualizamos el estado del objeto

    this.taskMs.istasks.update(tasks => { // Actualizamos el objeto en el signal
      const index = tasks.findIndex(t => t.id === movedTask.id); // Buscamos la posicion del objeto movido en el signal
      if (index === -1) return tasks; // Retornamos si no lo encuentra
      
      const updatedTasks = [...tasks]; // Objetos a asctualizar
      updatedTasks[index] = movedTask; // Actualizamos el objeto movido
      return updatedTasks; // Retornamos
    });

	// Actualizamos en el backend
    this.taskService.updateTask(movedTask).subscribe({ 
      next: () => console.log('Tarea actualizada en backend'),
      error: err => console.error('Error al actualizar tarea', err)
    });
  }

```

- moveItemInArray: Permite mover el objeto entre posiciones de una lista
- transferArrayItem: Permite mover el objeto entre listas.

