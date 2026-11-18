---
tags:
  - arquitectura
  - arquitectura-hexagonal
fecha: 2026-06-24
notas:
---
---
![[Pasted image 20260624091022.png]]
Las capas mas internas no pueden depender de capas externas.
Puertos (Interfaces): sirven para que las capas puedan comunicarse.
Adaptador: comunicación con un servicio externo sobre nuestra  aplicación (proyecto).
Capa de dominio: aquí se definen las reglas de nuestro sistema. Donde se define la lógica de negocio. 
Lógica de negocio: es el conjunto de reglas, procesos, cálculos y políticas que definen **cómo funciona realmente tu aplicación** desde el punto de vista de la empresa o del mundo real.
Capa de infraestructura: se encarga de gestionar la comunicación con servicios externos.
Capa de aplicación: aquí se implementa la lógica de negocio. También se encuentran los puertos.
Estructura del proyecto:
- domain:
	- models:
	- ports:
		- in:
		- out:
- application:
	- services:
	- usecases:
- infraestructure:
	- adaptaters:
	- config:
	- controllers:
	- entities:
	- repositories:

La arquitectura hexagonal, también conocida como **arquitectura de puertos y adaptadores (Ports & Adapters)**, es un patrón de diseño que busca **aislar la lógica de negocio central (el dominio) de los detalles técnicos externos** como bases de datos, APIs, o interfaces de usuario.

El principio clave es que las dependencias apuntan **hacia adentro**. La capa de `domain` es el núcleo y no debe saber nada sobre el mundo exterior. Las capas de `application` e `infrastructure` dependen de ella, y nunca al revés.

A continuación, te detallo qué tipo de clases y entidades deben alojarse en cada una de las carpetas que has mencionado, basándome en las convenciones más comunes y ejemplos prácticos.

---

### 1. Carpeta `domain` (El Corazón de tu Negocio)

Esta es la capa más importante y pura de la aplicación. Contiene toda la lógica de negocio y las reglas que definen tu problema de negocio. **No debe tener dependencias de frameworks, bases de datos, ni librerías externas.** Es completamente independiente y, por tanto, fácilmente testeable.

*   **`domain/models/`**: Aquí residen las **entidades de negocio (o agregados) y los objetos de valor (Value Objects)**. Representan los conceptos fundamentales de tu dominio, con su estado y su comportamiento asociado. Por ejemplo, `User`, `Order`, `Product`, `Money`, `Email`, `UserId`. Son clases simples (POJOs/POCOs) que encapsulan las reglas de negocio más esenciales.
*   **`domain/` (Adicional)**: También es común encontrar aquí otras subcarpetas como:
    *   `exceptions`: Excepciones personalizadas que son específicas del dominio (ej. `UserNotFoundException`, `InsufficientStockException`).
    *   `services`: **Servicios de dominio**. Contienen lógica de negocio que no pertenece de forma natural a una sola entidad, sino que involucra a varias de ellas.

---

### 2. Carpeta `application` (Orquestación y Casos de Uso)

Esta capa actúa como el orquestador. Define **qué** puede hacer tu aplicación, pero no **cómo** lo hace. Coordina el flujo de datos entre el mundo exterior y el dominio. Depende de la capa de `domain`.

*   **`application/ports/in/`**: Define los **puertos de entrada (input ports)**. Son interfaces que especifican los **casos de uso** que la aplicación puede ejecutar. Es la "cara" que el mundo exterior (como un controlador REST) ve para interactuar con tu lógica de negocio. Ejemplo: `CreateOrderUseCase`, `GetUserQuery`.
*   **`application/ports/out/`**: Define los **puertos de salida (output ports)**. Son interfaces que la aplicación necesita para comunicarse con el mundo exterior, por ejemplo, para **persistir datos** o **llamar a servicios externos**. La aplicación define "necesito un repositorio para guardar usuarios", pero no implementa cómo se guarda. Ejemplo: `UserRepositoryPort`, `PaymentServicePort`.
*   **`application/services/` o `application/usecases/`**: Aquí se encuentran las **implementaciones de los puertos de entrada** (los casos de uso). Estas clases orquestan el flujo: reciben datos del puerto de entrada, validan reglas de negocio usando las entidades del `domain`, y utilizan los puertos de salida (`out`) para obtener o guardar información. No deben tener lógica de negocio compleja, sino más bien de coordinación.

---

### 3. Carpeta `infrastructure` (Detalles Técnicos y Adaptadores)

Esta es la capa más externa. Contiene todas las implementaciones concretas de los puertos definidos en `application`. Aquí es donde viven los frameworks, las bases de datos, los clientes HTTP, etc. Depende de las capas `application` y `domain`.

*   **`infrastructure/adapters/`**: Contiene las implementaciones de los puertos, por lo que a menudo se subdivide en:
    *   **`in/` o `driving` (Adaptadores de Entrada)**: Son los que **reciben** peticiones del exterior y llaman a los puertos de entrada (`ports/in`).
        *   **`controllers/`**: Implementan los controladores REST, WebSockets, o cualquier otro punto de entrada.
        *   **`dto/`**: Objetos de Transferencia de Datos (DTOs) que se usan para mapear las peticiones y respuestas de la API, evitando exponer directamente las entidades de dominio.
        *   **`mappers/`**: Clases que convierten entre DTOs y objetos de dominio.
    *   **`out/` o `driven` (Adaptadores de Salida)**: Son los que **ejecutan** las operaciones solicitadas por la aplicación a través de los puertos de salida (`ports/out`).
        *   **`persistence/`**: Agrupa los adaptadores para la persistencia de datos.
            *   **`repositories/`**: Implementaciones concretas de los repositorios definidos como puertos de salida. Aquí se usa JPA, MongoDB, etc..
            *   **`entities/`**: **Entidades de persistencia**. Son clases que representan la tabla de la base de datos, no el negocio. Es crucial mantenerlas separadas de las entidades de `domain/models`.
            *   **`mappers/`**: Convierten entre entidades de persistencia y entidades de dominio.
*   **`infrastructure/config/`**: Almacena clases de configuración de la aplicación. Por ejemplo, configuración de Spring, seguridad, beans, etc..

### Resumen en tabla

| Carpeta | Subcarpeta | Contenido Principal | Ejemplo |
| :--- | :--- | :--- | :--- |
| **`domain`** | `models/` | Entidades de negocio, Objetos de Valor | `User.java`, `Order.java`, `Money.java` |
| | `exceptions/` | Excepciones de negocio | `UserNotFoundException` |
| | `services/` | Servicios de dominio | `PricingService` |
| **`application`** | `ports/in/` | **Interfaces** de casos de uso (Input Ports) | `CreateOrderUseCase` |
| | `ports/out/` | **Interfaces** para infraestructura (Output Ports) | `UserRepositoryPort` |
| | `usecases/` o `services/` | **Implementación** de los casos de uso | `CreateOrderService` |
| **`infrastructure`** | `adapters/in/controllers/` | Controladores REST (Adaptadores de entrada) | `OrderController` |
| | `adapters/in/dto/` | DTOs para la API | `CreateOrderRequest` |
| | `adapters/out/persistence/entities/` | Entidades JPA (Adaptadores de salida) | `UserEntity` |
| | `adapters/out/persistence/repositories/` | Implementación de repositorios | `JpaUserRepository` |
| | `config/` | Clases de configuración | `SecurityConfig` |

### Flujo de una Petición (Ejemplo)

1.  Un cliente HTTP hace una petición a `POST /orders`.
2.  El **`OrderController`** (en `infrastructure/adapters/in/controllers/`) recibe la petición.
3.  El controlador convierte el `CreateOrderRequest` (DTO) a un objeto de dominio y llama al puerto de entrada **`CreateOrderUseCase`** (en `application/ports/in/`).
4.  La implementación de este puerto, **`CreateOrderService`** (en `application/usecases/`), orquesta la operación:
    *   Valida los datos usando las entidades de `domain/models`.
    *   Guarda la orden llamando al puerto de salida **`OrderRepositoryPort`** (en `application/ports/out/`).
5.  La implementación de este puerto, **`JpaOrderRepository`** (en `infrastructure/adapters/out/persistence/repositories/`), realiza la operación real en la base de datos.
6.  El flujo de datos regresa a través de las capas hasta que el controlador devuelve una respuesta HTTP.
