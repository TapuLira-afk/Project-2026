---
tags:
  - semana-3
  - diseño-funcional
  - casos-de-uso
  - diseño-tecnico
  - diagrama-contexto
  - diagrama-clases
  - postgresql
  - migracion-base-datos
  - gitlab
  - documentacion
  - prince2
  - pbs
  - quality-register
fecha: 2026-06-09
notas:
---
---
## 🎯 Objetivo 1 – Diseño funcional de la aplicación

### ¿Qué debes aprender?
- Qué es un **diseño funcional**: casos de uso, historias de usuario, flujo de pantallas.
- Cómo documentar **requisitos funcionales** de un software de manera sencilla.

### ¿Qué debes hacer?
1. Escribe en `docs/design.md` (o en un documento aparte) las **historias de usuario** principales de TaskBoard. Por ejemplo: "Como usuario quiero crear una tarea y verla en la columna correspondiente", "Como usuario quiero mover una tarea entre columnas", etc.
2. Define los **casos de uso** más importantes (crear tarea, editar tarea, eliminar tarea) con su flujo básico.
3. Haz un esquema del **flujo de pantallas**: desde que el usuario entra en el tablero, abre el modal, crea una tarea y la ve reflejada.
4. Relaciona este diseño con la PBS: añade los nuevos productos (documentos de diseño) a tu `pbs.md` y actualiza el `quality-register.md` si lo ves necesario.

---

## 🎯 Objetivo 2 – Diseño técnico y de arquitectura

### ¿Qué debes aprender?
- Qué es un **diagrama de contexto** y cómo representa las interacciones del sistema con usuarios y servicios externos.
- Cómo justificar las decisiones técnicas del stack.

### ¿Qué debes hacer?
1. En el mismo `docs/design.md` (o en `docs/architecture.md`), dibuja un **diagrama de contexto** simple (puede ser en texto o con cualquier herramienta) donde aparezcan: el navegador (Angular), la API REST (Spring Boot), la base de datos (PostgreSQL) y los pipelines (GitHub Actions / GitLab CI).
2. Justifica las elecciones de tecnología que ya has hecho:
   - ¿Por qué Angular y no React/Vue?
   - ¿Por qué Spring Boot?
   - ¿Por qué PostgreSQL en lugar de H2 para producción/pruebas?
   - ¿Por qué GitHub Actions / GitLab CI?
   - ¿Por qué Docker y Kubernetes?
3. Documenta estas decisiones en una sección del archivo de arquitectura.

---

## 🎯 Objetivo 3 – Diseño de clases y estructura

### ¿Qué debes aprender?
- Cómo hacer un **diagrama de clases UML simplificado** para el backend y para los modelos del frontend.

### ¿Qué debes hacer?
1. Para el **backend**, representa gráficamente (o en texto estructurado) las clases principales: `Task` (entidad), `TaskRepository`, `TaskService` (interfaz), `TaskServiceImpl`, `TaskController`. Muestra sus relaciones (herencia/implementación y asociación).
2. Para el **frontend**, muestra la estructura de tipos: `Task` (interfaz TypeScript), `Column`, los servicios (`TasksServices`), el nuevo `TaskStore` (si lo implementaste) y los componentes (`BoardComponent`, `CreateTask`). No necesitas un diagrama exhaustivo; basta con que quede claro cómo se relacionan.
3. Incluye ambos diagramas en `docs/design.md`.

---

## 🎯 Objetivo 4 – Migración a PostgreSQL real

### ¿Qué debes aprender?
- Cómo instalar PostgreSQL localmente (o usar un contenedor Docker).
- Cómo configurar Spring Boot para usar PostgreSQL en lugar de H2.
- La diferencia entre base de datos en memoria (H2) y persistente (PostgreSQL).

### ¿Qué debes hacer?
1. Instala PostgreSQL en tu máquina o levántalo con Docker (`docker run ...`). Tú decides cuál prefieres.
2. Crea una base de datos para el proyecto (por ejemplo `taskboard`).
3. Modifica `application.properties` (o `application.yml`) para apuntar a PostgreSQL. Añade la dependencia del driver de PostgreSQL en el `pom.xml`.
4. Arranca el backend y verifica con Postman que las tareas se guardan y permanecen tras reiniciar el servidor.
5. Actualiza los tests (si ya tienes Testcontainers, asegúrate de que usen PostgreSQL; si no, se configurará más adelante, pero de momento la conexión a PostgreSQL debe funcionar en desarrollo).

---

## 🎯 Objetivo 5 – Primera toma de contacto con GitLab

### ¿Qué debes aprender?
- Crear una cuenta en GitLab.com y un nuevo proyecto.
- Subir el código existente a GitLab (puede ser como mirror o como repositorio independiente).
- Explorar las funcionalidades principales: **Issues**, **Boards**, **CI/CD**, **Container Registry**.

### ¿Qué debes hacer?
1. Regístrate en [gitlab.com](https://gitlab.com) y crea un proyecto **TaskBoard** (privado o público, como prefieras).
2. Sube tu código actual a GitLab (puedes añadir un remote extra y hacer push, o importar el repositorio de GitHub).
3. Navega por la interfaz: crea algunos issues de prueba, mira cómo se configura un pipeline con `.gitlab-ci.yml` (solo leer la documentación, no hace falta implementar ahora).
4. Deja preparado el repositorio para que en semanas posteriores puedas configurar CI/CD en GitLab.
5. Anota en el Lessons Log qué diferencias encuentras con GitHub.

---

## 🔧 Peticiones de cambio pendientes (I06 e I07)

Si tienes tiempo esta semana, puedes avanzar en ellas:

- **I06 – Validaciones del formulario**: añade `Validators.minLength(3)` y `Validators.maxLength(50)` al campo `title`, y muestra mensajes de error en la plantilla.
- **I07 – Respuestas HTTP adecuadas**: usa `ResponseEntity` en el controlador para devolver 201 al crear, 404 si no encuentra al actualizar/eliminar, y 204 al eliminar con éxito.

Si no te da tiempo, no pasa nada; puedes dejarlas para la Semana 4.

---

## 📋 Documentación PRINCE2 asociada

- **Quality Register**: añade una entrada para cada documento de diseño (diseño funcional, técnico, de clases) con su criterio de aceptación.
- **PBS**: actualiza con los nuevos productos de diseño (ya tienes la base, solo añade los detalles que surjan).
- **Daily Log**: registra tus avances diarios.
- **Lessons Log**: refleja las lecciones que aprendas durante la migración a PostgreSQL y la exploración de GitLab.

---

## ✅ Checklist de la Semana 3

- [x] Historias de usuario y casos de uso documentados. ✅ 2026-06-10
- [x] Diagrama de contexto y justificación del stack. ✅ 2026-06-10
- [x] Diagrama de clases (backend y frontend) en la documentación. ✅ 2026-06-10
- [x] PostgreSQL instalado y configurado en Spring Boot. ✅ 2026-06-13
- [x] Backend funcionando con PostgreSQL, datos persistentes tras reinicio. ✅ 2026-06-13
- [x] Cuenta de GitLab creada, proyecto subido y exploración inicial realizada. ✅ 2026-06-13
- [x] Issue Register y Lessons Log actualizados con lo nuevo. ✅ 2026-06-13
- [x] (Opcional) Validaciones del formulario implementadas (I06). ✅ 2026-06-10
- [x] (Opcional) ResponseEntity implementado (I07). ✅ 2026-06-10