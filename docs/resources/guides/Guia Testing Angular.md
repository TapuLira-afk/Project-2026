---
tags:
  - testing
  - angular
  - frontend
fecha: 2026-06-29
notas:
---
---
# Configuración previa 
- Instalar las dependencias vitest @analogjs/vitest-angular jsdom @vitest/ui
```bash
npm install -D vitest @analogjs/vitest-angular jsdom @vitest/ui

// Ejecutamos el schematic de configuración
ng g @analogjs/vitest-angular:setup --project [nombre-de-tu-proyecto]

// Este comando:
// - Crea vite.config.ts en la raíz (o en la carpeta del proyecto).
// - Crea src/test-setup.ts (o similar) con la configuración del TestBed.
// - Actualiza angular.json para que ng test use el builder de Vitest.
// - Actualiza tsconfig.spec.json para incluir tipos de Vitest.
```
- Los archivos creados deben tener el siguiente aspecto:
```ts
// vite.config.mts
/// <reference types="vitest" />

import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';
import viteTsConfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [angular(), viteTsConfigPaths()],

  test: {
    globals: true,
    environment: 'jsdom',
    // browser: {
    //   enabled: true,
    //   provider: playwright(),
    //   instances: [{ browser: 'chromium' }],
    // },
    deps: {
      inline: ['@angular/core', '@angular/common', '@angular/platform-browser'],
    },

    setupFiles: ['src/test-setup.ts'],
    include: ['**/*.spec.ts'],
    reporters: ['default'],
  },
  define: {
    'import.meta.vitest': mode !== 'production',
  },
}));

//test-setup
import '@angular/compiler';
import '@analogjs/vitest-angular/setup-snapshots';
import '@analogjs/vitest-angular/setup-serializers';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';

setupTestBed({ browserMode: true });

```
- Después de instalar las dependencias configuraremos `package.json` con scripts útiles.
```java
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "vitest",
    "test:ci": "vitest run",
    "serve:ssr:frontend": "node dist/frontend/server/server.mjs"
  },
```
- Comenta la siguiente linea de codigo en el archivo test (app.spec.ts) del componente app si no usas etiquetas de titulo para dicho componente (`<h1></h1>`) (Opcional).
```ts
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  // it('should render title', async () => {
  //   const fixture = TestBed.createComponent(App);
  //   await fixture.whenStable();
  //   const compiled = fixture.nativeElement as HTMLElement;
  //   expect(compiled.querySelector('h1')?.textContent).toContain('Hello, frontend');
  // });
});
```

# Estructura del test
```ts
// contador.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContadorComponent } from './contador.component';

describe('ContadorComponent', () => { // Definicion de variables
  let component: ContadorComponent;
  let fixture: ComponentFixture<ContadorComponent>;

  // Configuración que se ejecuta ANTES de cada prueba
  beforeEach(async () => {
    await TestBed.configureTestingModule({
	    declarations: [ MiComponente ], // Componente a testear
	    imports: [ HttpClientTestingModule ], // Módulos necesarios (versión de prueba)
	    providers: [ MiServicioReal ] // O usa { provide: MiServicio, useClass: MockServicio }
    }).compileComponents(); // Compila el componente (necesario si usas plantillas externas)
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Detecta los cambios iniciales (ciclo de vida ngOnInit)
  });

  // TEST 1: Comprobar que el componente se crea
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```

## Patrón **AAA (Arrange, Act, Assert)**:
Cada `it()` representa una prueba unitaria concreta. **Dentro de cada `it`**, se sigue el patrón:

- **Arrange (Preparar)**: Configuras las variables, creas datos falsos o configuras el espía (spy) de un servicio.
- **Act (Actuar)**: Ejecutas la función que quieres probar o simulas un evento del usuario (click, input, etc.).
- **Assert (Afirmar)**: Usas `expect()` para verificar que el resultado sea el esperado.
```ts
it('debería incrementar el contador al hacer click', () => {
  // 1. Arrange
  const boton = fixture.debugElement.nativeElement.querySelector('button');
  expect(component.contador).toBe(0);

  // 2. Act
  boton.click(); // Simula el click
  fixture.detectChanges(); // Actualiza la vista (obligatorio si cambia el DOM)

  // 3. Assert
  expect(component.contador).toBe(1);
  expect(boton.textContent).toContain('1');
});
```

# Tecnologías requeridas:

## Uso de Mock
El objetivo del mockeo es **aislar la unidad que pruebas** (componente o servicio) de sus dependencias reales (peticiones HTTP, bases de datos, localStorage, etc.). Así garantizas que tu test solo falle si tu lógica falla, no si el servidor está caído.

### Formas de mockear:
1. **`useValue`** (El más común): Sustituyes el servicio por un objeto literal con métodos falsos.
2. **`useClass`** (Para mocks complejos): Creas una clase aparte con métodos falsos.

#### Ejemplo completo de uso de Mocks
##### Servicio y componente necesarios para el ejemplo
```ts
// ------------------------------------------------------------
// 1. DEFINIMOS EL SERVICIO REAL (simplificado dentro del test)
// ------------------------------------------------------------
@Injectable()
class MiServicio {
  // Caso 1: Método que devuelve datos
  getDatos(): Observable<string[]> {
    return of(['real1', 'real2']);
  }

  // Caso 2: Subject para estado compartido (ej: auth)
  private estadoSubject = new BehaviorSubject<boolean>(false);
  getEstado() {
    return this.estadoSubject.asObservable();
  }
  cambiarEstado(valor: boolean) {
    this.estadoSubject.next(valor);
  }

  // Caso 6: Método que puede fallar (para probar errores)
  getDatosConError(): Observable<string[]> {
    return throwError(() => new Error('Error del servidor real'));
  }
}

// ------------------------------------------------------------
// 2. DEFINIMOS EL COMPONENTE QUE VAMOS A TESTEAR
// ------------------------------------------------------------
@Component({
  selector: 'app-ejemplo',
  template: `
    <div>
      <ul>
        <li *ngFor="let item of datos">{{ item }}</li>
      </ul>
      <p *ngIf="cargando">Cargando...</p>
      <p *ngIf="errorMensaje" class="error">{{ errorMensaje }}</p>
      <p *ngIf="estadoActual">Usuario logueado</p>
      <button (click)="cargarDatos()">Recargar</button>
    </div>
  `
})
class MiComponente implements OnInit {
  datos: string[] = [];
  cargando = false;
  errorMensaje = '';
  estadoActual = false;
  constructor(private servicio: MiServicio) {}
  ngOnInit(): void {
    this.cargarDatos(); // Caso 1 y 6 (según el mock)
  }
  cargarDatos(): void {
    this.cargando = true;
    this.errorMensaje = '';
    this.servicio.getDatos().subscribe({
      next: (data) => {
        this.datos = data;
        this.cargando = false;
      },
      error: (err) => {
        this.errorMensaje = err.message;
        this.cargando = false;
      }
    });
  }
  actualizarEstado(): void {
    this.servicio.getEstado().subscribe((est) => {
      this.estadoActual = est;
    });
  }
}

```

##### Test de ejemplo con diferentes mocks
```ts
// ------------------------------------------------------------
// 3. SUITE DE PRUEBAS
// ------------------------------------------------------------
describe('Guía completa de tests con Vitest', () => {

  // ---------- 3.1. CREAMOS EL MOCK BASE (Objeto literal) ----------
  
  // Caso 1 y 3: Mock con todos los métodos que usa el componente.
  const mockDatosIniciales = ['mock1', 'mock2']; // <-- Mock de los datos iniciales
  
  const mockServicio = { // <-- Mock del servicio
  
    // Caso 1: getDatos devuelve un Observable con datos fijos
    getDatos: vi.fn().mockReturnValue(of(mockDatosIniciales)),
    
    // Caso 2: Subject real expuesto para poder emitir desde el test
    estadoSubject: new BehaviorSubject<boolean>(false), // <-- Creamos una instacia booleana real
    getEstado: vi.fn().mockImplementation(function() { // <-- Creamos un metodo con una nueva implementacion
      return this.estadoSubject.asObservable(); // <-- Valor retornado
    }),
    
    cambiarEstado: vi.fn(),

    // Caso 6: getDatosConError (lo usaremos en un test con spyOn)
    getDatosConError: vi.fn().mockReturnValue(throwError(() => new Error('Mock error')))
  };

  // ---------- 3.2. CONFIGURACIÓN DEL TestBed ----------
  let component: MiComponente;
  let fixture: ComponentFixture<MiComponente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiComponente],
      providers: [
        { provide: MiServicio, useValue: mockServicio } // Inyectamos el mock
      ]
    }).compileComponents();

    // Creamos el componente
    fixture = TestBed.createComponent(MiComponente);
    component = fixture.componentInstance;
	fixture.detectChanges();
	
    // Limpieza de espías entre cada prueba (buena práctica)
    vi.restoreAllMocks();
  });

  // ---------- 3.3. PRUEBA 1: El componente se crea correctamente ----------
  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  // ---------- 3.4. PRUEBA 2: Caso 1 - Mock básico (comportamiento por defecto) ----------
  it('CASO 1: debería cargar los datos del mock al iniciar (ngOnInit)', () => {

    // Assert: Verificamos que el servicio fue llamado y los datos se asignaron
    expect(serviceInyectado.getDatos).toHaveBeenCalledTimes(1);
    expect(component.datos).toEqual(['mock1', 'mock2']);
    expect(component.cargando).toBe(false);
  });

  // ---------- 3.5. PRUEBA 4: Caso 2 - Mock que lanza ERROR ----------
  it('CASO 2: debería mostrar mensaje de error si el servicio falla', () => {
    // Arrange: Forzamos un error en el método getDatos
    vi.spyOn(serviceInyectado, 'getDatos').mockReturnValue(
      throwError(() => new Error('Fallo en la red'))
    );

    // Assert
    expect(component.errorMensaje).toBe('Fallo en la red');
    expect(component.cargando).toBe(false);
    expect(component.datos).toEqual([]); // No se cargaron datos
  });

  // ---------- 3.6. PRUEBA 5: Caso 5 - Mock con Subject (BehaviorSubject) ----------
  it('CASO 5: debería reaccionar a cambios en el estado (Subject)', () => {
    // Act: Emitimos un nuevo valor a través del Subject expuesto
    mockServicio.estadoSubject.next(true);
    
    // Llamamos al método del componente que se suscribe al estado
    component.actualizarEstado();
    
    // Assert
    expect(component.estadoActual).toBe(true);
    
    // Volvemos a emitir false
    mockServicio.estadoSubject.next(false);
    component.actualizarEstado();
    expect(component.estadoActual).toBe(false);
  });

  // ---------- 3.7. PRUEBA 6: Caso 4 + fakeAsync (Asincronía con delay) ----------
  it('CASO 4 (avanzado): debería mostrar "Cargando..." mientras espera (fakeAsync + tick)', fakeAsync(() => {
    // Arrange: Simulamos que el servicio tarda 2 segundos en responder
    vi.spyOn(serviceInyectado, 'getDatos').mockReturnValue(
      of(['dato tardío']).pipe(delay(2000))
    );
    
    // En este punto, el loading debe estar en true
    expect(component.cargando).toBe(true);
    expect(component.datos).toEqual([]); // Aún no llegaron

    // Avanzamos el tiempo 2 segundos
    tick(2000);
    fixture.detectChanges(); // Actualizamos el DOM y las variables

    // Assert: Ya debe haber terminado de cargar
    expect(component.cargando).toBe(false);
    expect(component.datos).toEqual(['dato tardío']);
    expect(component.errorMensaje).toBe('');
  }));
});
```

### Casos de Mockeo en Angular (Vitest)

| Caso de Uso                                               | Código para CREAR el Mock                                                                                                                  | Verificación típica                                   |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| **Datos estáticos (más común)**                           | `getUsers: vi.fn().mockReturnValue(of([{id:1}]))`                                                                                          | `expect(service.getUsers).toHaveBeenCalled()`         |
| **Lanzar error en Observable**                            | `getUsers: vi.fn().mockReturnValue(throwError(() => new Error('500')))`                                                                    | `expect(component.error).toBe('Timeout')`             |
| **Estado reactivo (Subject)**  <br>_(El que preguntaste)_ | `subject$ = new BehaviorSubject(false);`  <br>`getEstado: vi.fn().mockImplementation(function() { return this.subject$.asObservable(); })` | `expect(component.valor).toBe(true)`                  |
| **Simular delay / Asincronía**                            | `getData: vi.fn().mockReturnValue(of('ok').pipe(delay(1000)))`                                                                             | Usar `fakeAsync` + `tick(2000)` y verificar `loading` |
| **Mock de librería externa / utilidad**                   | `vi.mock('../utils/logger', () => ({ log: vi.fn() }))`                                                                                     | `expect(logger.log).toHaveBeenCalledWith('Hola')`     |
| **Lógica compleja (con parámetros)**                      | `sumar: vi.fn().mockImplementation((a, b) => a + b)`                                                                                       | `expect(service.sumar(2,3)).toBe(5)`                  |
## Uso de Spy

Un **espía (spy)** en Vitest (y en testing en general) es como un "detective privado" que contratas para que vigile a una función. Te dice:

- **Si fue llamada o no**.
- **Cuántas veces fue llamada**.
- **Con qué argumentos fue llamada**.
- **Qué valor devolvió** (o puedes forzarlo a devolver lo que tú quieras).

En Angular, los spies son **la herramienta fundamental** para aislar componentes y servicios.

Aquí tienes la guía definitiva dividida en **3 partes**: Creación, Manipulación y Verificación.

---

### ¿Cómo se crea un espía? (`vi.fn()` vs `vi.spyOn`)

Tienes **dos formas** de crear un espía en Vitest, y saber cuál usar es clave.

| Método | Sintaxis | ¿Cuándo usarlo? | Ejemplo |
| :--- | :--- | :--- | :--- |
| **Crear desde cero** | `vi.fn()` | Cuando estás construyendo un **mock completo** (objeto literal) y el método **no existe** todavía en el objeto real, o quieres una función virgen. | `const miSpy = vi.fn();` |
| **Espiar un método existente** | `vi.spyOn(objeto, 'metodo')` | Cuando ya tienes un objeto **inyectado** (como un servicio) y quieres espiar un método que **ya existe** en él para ver si el componente lo llama. | `vi.spyOn(servicio, 'getUsers')` |

---

#### Ejemplo práctico de creación

```typescript
// Opción 1: Crear un espía "virgen"
const miSpy = vi.fn(); 
miSpy('hola'); // Lo llamamos
expect(miSpy).toHaveBeenCalledWith('hola'); // ✅

// Opción 2: Espiar un método de un objeto existente (el más usado en Angular)
const mockServicio = { 
  getDatos: () => 'real' 
};
const spy = vi.spyOn(mockServicio, 'getDatos');
mockServicio.getDatos(); // Llamamos al método
expect(spy).toHaveBeenCalled(); // ✅
```

---

### ¿Cómo se manipula el comportamiento del espía?

Una vez creado, el espía es **tuyo**. Puedes decirle qué hacer cuando sea llamado. Estos son los 5 modificadores que usarás el 95% del tiempo:

| Modificador | Efecto | Caso de uso típico |
| :--- | :--- | :--- |
| `.mockReturnValue(valor)` | Devuelve siempre el mismo valor. | Mock de datos estáticos. |
| `.mockReturnValueOnce(valor)` | Devuelve un valor **solo la primera vez** que se llama. | Simular paginación o IDs secuenciales. |
| `.mockImplementation(fn)` | Ejecuta la función personalizada que le des. | Mock con lógica condicional (`if/else`) o que necesita `this`. |
| `.mockImplementationOnce(fn)` | Ejecuta tu función **solo una vez**. | Diferentes respuestas en la misma prueba. |
| `.mockRejectedValue(error)` / `.mockResolvedValue(data)` | Para **Promesas** (si usas `async/await` en lugar de Observables). | Mock de `HttpClient` con Promesas. |

---

### 🧪 Ejemplos en código

```typescript
const spy = vi.fn();

// Caso 1: Devuelve siempre 42
spy.mockReturnValue(42);
console.log(spy()); // 42
console.log(spy()); // 42

// Caso 2: Primero 10, luego 20, luego siempre 30
spy.mockReturnValueOnce(10).mockReturnValueOnce(20).mockReturnValue(30);
console.log(spy()); // 10
console.log(spy()); // 20
console.log(spy()); // 30
console.log(spy()); // 30

// Caso 3: Lógica personalizada
spy.mockImplementation((a, b) => {
  if (a > b) return 'mayor';
  return 'menor';
});
console.log(spy(5, 3)); // 'mayor'

// Caso 4: Para Promesas (Async/Await)
const spyPromise = vi.fn().mockResolvedValue('Éxito');
await spyPromise(); // devuelve 'Éxito'
```


## Uso de Expect
### 1. Comparadores Básicos (Igualdad)

Los más usados para comprobar valores simples o estructuras complejas.

|Matcher|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.toBe(valor)`**|Igualdad estricta (usando `Object.is`). Ideal para números, strings y booleanos. **No** funciona para objetos/arrays (compara referencias).|`expect(2 + 2).toBe(4);`  <br>`expect('Hola').toBe('Hola');`|
|**`.toEqual(valor)`**|Igualdad profunda (compara recursivamente todas las propiedades). Úsalo para objetos y arrays.|`expect({ nombre: 'Ana' }).toEqual({ nombre: 'Ana' });`  <br>`expect([1, 2]).toEqual([1, 2]);`|
|**`.toStrictEqual(valor)`**|Igualdad profunda **pero más estricta** que `toEqual`. Rechaza propiedades undefined y clases diferentes.|`expect({ a: 1 }).toStrictEqual({ a: 1 });`|

---

### 2. Booleanos y Nulabilidad

Para comprobar valores verdaderos, falsos o vacíos.

|Matcher|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.toBeTruthy()`**|Que el valor sea "verdadero" en JavaScript (cualquier cosa que no sea `false`, `0`, `''`, `null`, `undefined` o `NaN`).|`expect(1).toBeTruthy();`  <br>`expect('texto').toBeTruthy();`|
|**`.toBeFalsy()`**|Que el valor sea "falso" (`false`, `0`, `''`, `null`, `undefined` o `NaN`).|`expect(0).toBeFalsy();`  <br>`expect('').toBeFalsy();`|
|**`.toBeNull()`**|Que sea exactamente `null`.|`expect(variable).toBeNull();`|
|**`.toBeUndefined()`**|Que sea exactamente `undefined`.|`expect(objeto.propiedadNoExistente).toBeUndefined();`|
|**`.toBeDefined()`**|Que **no** sea `undefined` (existe).|`expect(objeto.propiedadExistente).toBeDefined();`|
|**`.toBeNaN()`**|Que sea `NaN` (Not a Number).|`expect(parseInt('hola')).toBeNaN();`|

---

### 3. Comparadores Numéricos

Para operaciones con números.

|Matcher|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.toBeGreaterThan(n)`**|Mayor que (`>`).|`expect(10).toBeGreaterThan(5);`|
|**`.toBeGreaterThanOrEqual(n)`**|Mayor o igual que (`>=`).|`expect(10).toBeGreaterThanOrEqual(10);`|
|**`.toBeLessThan(n)`**|Menor que (`<`).|`expect(3).toBeLessThan(5);`|
|**`.toBeLessThanOrEqual(n)`**|Menor o igual que (`<=`).|`expect(5).toBeLessThanOrEqual(5);`|
|**`.toBeCloseTo(n, decimales)`**|Para números con decimales (evita errores de precisión en coma flotante).|`expect(0.1 + 0.2).toBeCloseTo(0.3, 5);`|

---

### 4. Comparadores de Textos (Strings)

Para buscar patrones o subcadenas.

|Matcher|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.toMatch(regexp)`**|Que el string cumpla con la expresión regular.|`expect('Hola Mundo').toMatch(/Mundo/);`  <br>`expect('123-45').toMatch(/^\d{3}-\d{2}$/);`|
|**`.toContain(substring)`**|Que el string **contenga** una subcadena específica.|`expect('Angular es genial').toContain('genial');`|

---

### 5. Comparadores de Arrays y Objetos

Para comprobar elementos dentro de colecciones.

|Matcher|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.toContain(item)`**|Que un **array** contenga un elemento específico (comparación estricta).|`expect(['manzana', 'pera']).toContain('pera');`|
|**`.toContainEqual(item)`**|Que un **array de objetos** contenga un elemento que **coincida** (comparación profunda).|`expect([{ id: 1 }]).toContainEqual({ id: 1 });`|
|**`.toHaveLength(n)`**|Que el array o string tenga una longitud determinada.|`expect([1, 2, 3]).toHaveLength(3);`  <br>`expect('abc').toHaveLength(3);`|

---

### 6. Espías (Spies) - **¡Los más importantes en Angular!**

Para verificar que tus mocks o funciones fueron llamados correctamente.

|Matcher|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.toHaveBeenCalled()`**|Que el espía fue ejecutado al menos una vez.|`const spy = vi.fn();`  <br>`spy();`  <br>`expect(spy).toHaveBeenCalled();`|
|**`.toHaveBeenCalledTimes(n)`**|Que fue ejecutado exactamente `n` veces.|`spy(); spy();`  <br>`expect(spy).toHaveBeenCalledTimes(2);`|
|**`.toHaveBeenCalledWith(...args)`**|Que fue ejecutado **al menos una vez** con estos argumentos exactos.|`spy('hola', 5);`  <br>`expect(spy).toHaveBeenCalledWith('hola', 5);`|
|**`.toHaveBeenLastCalledWith(...args)`**|Que en su **última** ejecución recibió estos argumentos.|`spy(1); spy(2);`  <br>`expect(spy).toHaveBeenLastCalledWith(2);`|
|**`.toHaveBeenNthCalledWith(n, ...args)`**|Que en la **n-ésima** (1º, 2º, etc.) ejecución recibió estos argumentos.|`spy('primero'); spy('segundo');`  <br>`expect(spy).toHaveBeenNthCalledWith(2, 'segundo');`|
|**`.toHaveBeenCalledBefore(otroSpy)`**|Que este espía fue llamado **antes** que otro.|`expect(spyA).toHaveBeenCalledBefore(spyB);`|

---

### 7. Errores y Excepciones

Para probar que una función lanza un error cuando debe.

|Matcher|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.toThrow()`**|Que la función lanza **cualquier** error al ejecutarse.|`expect(() => { throw new Error('boom'); }).toThrow();`|
|**`.toThrowError(mensaje)`**|Que lanza un error con un mensaje específico.|`expect(() => { throw new Error('Fallo de red'); }).toThrowError('Fallo de red');`|
|**`.toThrowError(/regex/)`**|Que lanza un error que coincide con una expresión regular.|`expect(() => { throw new Error('Error 500'); }).toThrowError(/500/);`|

---

### 8. Matchers Avanzados (Utilitarios)

Para hacer aserciones más flexibles y "parciales".

|Matcher / Utilidad|Qué comprueba|Ejemplo (código)|
|---|---|---|
|**`.not`**|**Niega** la aserción siguiente.|`expect(1).not.toBe(2);`  <br>`expect(spy).not.toHaveBeenCalled();`|
|**`expect.any(constructor)`**|Comprueba que el valor sea una instancia del constructor.|`expect({ edad: 30 }).toEqual({ edad: expect.any(Number) });`|
|**`expect.stringContaining(sub)`**|Comprueba que un string contenga algo (útil para objetos parciales).|`expect('Hola mundo').toEqual(expect.stringContaining('mundo'));`|
|**`expect.objectContaining(partial)`**|Comprueba que un objeto contenga **al menos** esas propiedades.|`const usuario = { id: 1, nombre: 'Luis' };`  <br>`expect(usuario).toEqual(expect.objectContaining({ id: 1 }));`|
|**`expect.arrayContaining(partial)`**|Comprueba que un array contenga **al menos** esos elementos.|`expect([1, 2, 3, 4]).toEqual(expect.arrayContaining([2, 4]));`|
|**`.resolves`**|Para aserciones con **Promesas resueltas** (usar con `await`).|`await expect(Promise.resolve('ok')).resolves.toBe('ok');`|
|**`.rejects`**|Para aserciones con **Promesas rechazadas** (usar con `await`).|`await expect(Promise.reject('error')).rejects.toBe('error');`|

# Casos de uso

## Testing de un servicio
```ts
import { TestBed } from '@angular/core/testing';

import { RequestTaskDataModalService } from './request-task-data-modal-service';
import { Subject } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CreateTask } from '../components/create-task/create-task';
import { Task } from '../models/task';

describe('RequestTaskDataModalService', () => {
  let service: RequestTaskDataModalService;
  let mockModalService: any;
  let mockModalRef: any;
  let closedSubject: Subject<any>;
  let dismissedSubject: Subject<any>;


  beforeEach(() => {
    closedSubject = new Subject<any>();
    dismissedSubject = new Subject<any>();

    mockModalRef = {
      componentInstance: {},
      closed: closedSubject.asObservable(),
      dismissed: dismissedSubject.asObservable()
    };

    mockModalService = {
      open: vi.fn().mockReturnValue(mockModalRef)
    }
    TestBed.configureTestingModule({
      providers: [
        RequestTaskDataModalService,
        { provide: NgbModal, useValue: mockModalService }
      ]
    });
    service = TestBed.inject(RequestTaskDataModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should open the modal with CreateTask component', () => {
    const initialStatus = 'To Do';

    service.requestData(initialStatus).subscribe();

    expect(mockModalService.open).toHaveBeenCalledWith(CreateTask)
  });

  it('should set statTask on modal component instance', () => {
    const initialStatus = 'In Progress';

    service.requestData(initialStatus).subscribe();

    expect(mockModalRef.componentInstance.statTask).toBe(initialStatus);
  });

  it('should emit the new task when modal is closed', () => {
    const newTask: Task = {
      id: 1,
      title: 'New Task',
      description: 'Example',
      status: 'To Do'
    };

    let result: Task | null | undefined;

    service.requestData('To Do').subscribe(data => result = data);

    // Simulamos que el modal se cierra emitiendo la tarea
    closedSubject.next(newTask);

    expect(result).toBe(newTask);
  });

  it('should emit null when modal is dismissed', () => {
    let result: Task | null | undefined;

    service.requestData('To Do').subscribe(data => result = data);

    dismissedSubject.next(null);

    expect(result).toBe(null);
  });
});

```

## Testing de un servicio HTTP
```ts
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TasksServices } from './tasks-services';
import { Task } from '../models/task';

describe('TasksServices', () => {
  let service: TasksServices;
  let httpMock: HttpTestingController;

  const backendUrl = '/api/tasks';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(TasksServices);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('I should retrieve all the tasks using the GET method', () => {
    // ============================================================
    // 1. ARRANGE (Preparar los datos falsos)
    // ============================================================
    const mockTasks: Task[] = [
      { id: 1, description: 'example1', title: 'task1', status: 'Done' },
      { id: 2, description: 'example2', title: 'task2', status: 'In Progress' },
      { id: 3, description: 'example3', title: 'task3', status: 'To Do' },
    ];

    let result: Task[] | undefined;

    // ============================================================
    // 2. ACT (Ejecutar el método del servicio)
    // ============================================================
    service.getTasks().subscribe(data => {
      result = data;
    });

    const petition = httpMock.expectOne(backendUrl);

    expect(petition.request.method).toBe('GET');

    petition.flush(mockTasks);

    // ============================================================
    // 3. ASSERT (Verificar el resultado)
    // ============================================================
    expect(result).toEqual(mockTasks);
  });

  it('It should throw an error when the server returns a 500 response', () => {
    // ARRANGE
    let errorCatch: any;

    // ACT
    service.getTasks().subscribe({
      next: () => expect.fail('An error was expected, but data came in'),
      error: (err) => errorCatch = err
    });

    // Interceptamos
    const peticion = httpMock.expectOne(backendUrl);

    // En lugar de flush(ok), enviamos un error HTTP
    peticion.flush('Internal Server Error', {
      status: 500,
      statusText: 'Internal Server Error'
    });

    // ASSERT
    expect(errorCatch.status).toBe(500);
    expect(errorCatch.statusText).toBe('Internal Server Error');
  })

  it('I should create a note', () => {
    // ARRANGE
    const taskTest: Task = {
      id: 1,
      title: 'task1',
      description: 'task1',
      status: 'Done'
    }

    let result: Task | undefined;

    // ACT
    service.createTask(taskTest).subscribe(data => {
      result = data;
    });

    const petition = httpMock.expectOne(backendUrl);
    expect(petition.request.method).toBe('POST');
    petition.flush(taskTest);

    // ASSERT
    expect(result).toEqual(taskTest);
  });

  it('It should throw an error when the server returns a 400 response', () => {
    // ARRANGE
    const taskTest: Task = {
      id: 1,
      title: '',
      description: 'task1',
      status: 'Done'
    }

    let errorCatch: any;

    // ACT
    service.createTask(taskTest).subscribe({
      next: () => expect.fail('An error was expected, but data came in'),
      error: (err) => errorCatch = err
    });

    // Interceptamos
    const peticion = httpMock.expectOne(backendUrl);

    // En lugar de flush(ok), enviamos un error HTTP
    peticion.flush('Failed validation', {
      status: 400,
      statusText: 'Failed validation'
    });

    // ASSERT
    expect(errorCatch.status).toBe(400);
    expect(errorCatch.statusText).toBe('Failed validation');
  });

  it('I should update the note', () => {
    // ARRANGE
    const taskTest: Task = {
      id: 1,
      title: 'task1',
      description: 'task1',
      status: 'Done'
    }

    let result: Task | undefined;

    // ACT
    service.updateTask(taskTest).subscribe(data => {
      result = data;
    });

    const petition = httpMock.expectOne(`${backendUrl}/${taskTest.id}`);
    expect(petition.request.method).toBe('PUT');
    petition.flush(taskTest);

    // ASSERT
    expect(result).toEqual(taskTest);
  });

  it('It should throw an error when the server returns a 404 response', () => {
    // ARRANGE
    const taskTest: Task = {
      id: 1,
      title: 'task1',
      description: 'task1',
      status: 'Done'
    }

    let errorCatch: any;

    // ACT
    service.updateTask(taskTest).subscribe({
      next: () => expect.fail('An error was expected, but data came in'),
      error: (err) => errorCatch = err
    });

    // Interceptamos
    const peticion = httpMock.expectOne(`${backendUrl}/${taskTest.id}`);

    // En lugar de flush(ok), enviamos un error HTTP
    peticion.flush('Not Found', {
      status: 404,
      statusText: 'Not Found'
    });

    // ASSERT
    expect(errorCatch.status).toBe(404);
    expect(errorCatch.statusText).toBe('Not Found');
  })

  it('I should delete the note', () => {
    // ARRANGE
    const idTest = 1;

    let completed = false;

    // ACT
    service.deleteTask(idTest).subscribe({
      next: () => {},
      complete: () => { completed = true; }
    });

    const petition = httpMock.expectOne(`${backendUrl}/${idTest}`);
    expect(petition.request.method).toBe('DELETE');
    petition.flush('No Content', { status: 204, statusText: 'No Content' })

    // ASSERT
    expect(completed).toBe(true);
  })

  it('Should fail with 404 when deleting a non-existent task', () => {
    // ARRANGE
    const idTest = 1;

    let errorCatch: any;

    // ACT
    service.deleteTask(idTest).subscribe({
      next: () => expect.fail('An error was expected, but data came in'),
      error: (err) => errorCatch = err
    });

    const petition = httpMock.expectOne(`${backendUrl}/${idTest}`);
    expect(petition.request.method).toBe('DELETE');
    petition.flush('Not Found', {
      status: 404,
      statusText: 'Not Found'
    });

    // ASSERT
    expect(errorCatch.status).toBe(404);
    expect(errorCatch.statusText).toBe('Not Found');
  })
});

```

## Testing de un componente
```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateTask } from './create-task';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

describe('CreateTask', () => {
  let component: CreateTask;
  let fixture: ComponentFixture<CreateTask>;
  const modalStub = {
    close: vi.fn(),
    dismiss: vi.fn()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateTask, ReactiveFormsModule],
      providers: [
        { provide: NgbActiveModal, useValue: modalStub }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(CreateTask);
    component = fixture.componentInstance;
    component.statTask = 'Done';
    fixture.detectChanges();

    //await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an invalid form when empty', () => {
    expect(component.formCreateTask.valid).toBe(false);
    expect(component.formCreateTask.get('title')?.hasError('required')).toBe(true);
  });

  it('should validate status field', () => {
    const status = component.formCreateTask.get('status');

    expect(status?.value).toBe(component.statTask);
    expect(status?.disabled).toBe(true);
  })

  it('should disable submit button when form is invalid', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(button.disabled).toBe(true);
  });

  it('should enable submit button when form is valid', () => {
    component.formCreateTask.patchValue({
      title: 'Tarea de prueba',
      status: 'To do'
    });

    component.formCreateTask.updateValueAndValidity();

    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(button.disabled).toBe(false);
  });

  it('should call onSubmit() when submit button is clicked', () => {
    const submitSpy = vi.spyOn(component, 'onSubmit');

    component.formCreateTask.patchValue({
      title: 'Tarea de prueba',
      status: 'To do'
    });
    fixture.detectChanges();

    const submitButton: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    submitButton.click();
    
    expect(modalStub.close).toHaveBeenCalled();
    expect(submitSpy).toHaveBeenCalled();
  })

  it('should call onDismiss() when submit button is clicked', () => {
    const submitSpy = vi.spyOn(component, 'onDismiss');

    const submitButton: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="button"]');
    submitButton.click();

    expect(modalStub.dismiss).toHaveBeenCalled();
    expect(submitSpy).toHaveBeenCalled();
  })
});

```

# Consejos:
- Usa **`fixture.debugElement`** o **`fixture.nativeElement`** para acceder al DOM.
- Recuerda llamar a **`fixture.detectChanges()`** cada vez que modifiques una variable que afecte a la vista, para que Angular actualice el renderizado.
- Si pruebas un **servicio**, no necesitas `fixture`, solo inyectas el servicio con `TestBed.inject(Servicio)` y pruebas sus métodos directamente.
- Para evitar que un test contamine al siguiente, ejecuta esto `afterEach(() => { vi.restoreAllMocks(); });`

