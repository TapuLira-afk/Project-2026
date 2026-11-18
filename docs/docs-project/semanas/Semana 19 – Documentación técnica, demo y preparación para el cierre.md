---
tags:
  - semana-19
  - documentacion
  - openapi
  - swagger
  - architecture
  - demo
  - lighthouse
  - badges
  - cierre
  - fase-5
fecha: 2026-08-27
notas:
  - Documentación técnica completada (OpenAPI/Swagger, ARCHITECTURE.md)
  - Demo grabada y publicada
  - Badges de calidad añadidos
  - Preparación para el cierre formal del proyecto
---
---

## 🎯 Objetivo 1 – Documentación de la API con OpenAPI / Swagger

### ¿Qué debes aprender?
- Cómo documentar una API REST con **OpenAPI 3** (antiguo Swagger) en Spring Boot.
- Cómo generar una interfaz interactiva con **Swagger UI** para que los desarrolladores puedan probar los endpoints.
- Cómo mantener la documentación sincronizada con el código.

### ¿Qué debes hacer?
1. **Añadir la dependencia `springdoc-openapi`** en el `pom.xml` del backend:
   ```xml
   <dependency>
       <groupId>org.springdoc</groupId>
       <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
       <version>2.6.0</version>
   </dependency>
   ```
2. **Configurar OpenAPI**:
   - Crear una clase de configuración `OpenApiConfig.java` para personalizar la información de la API (título, descripción, versión, contacto, etc.).
   - Añadir anotaciones a los controladores y DTOs para enriquecer la documentación (`@Operation`, `@ApiResponse`, `@Schema`, etc.).
3. **Acceder a Swagger UI**:
   - Una vez arrancado el backend, acceder a `http://localhost:8080/swagger-ui/index.html`.
   - Probar los endpoints desde la interfaz interactiva.
4. **Generar documentación estática** (opcional):
   - Usar `springdoc-openapi` para generar un archivo `openapi.json` o `openapi.yaml` que pueda ser versionado en el repositorio.
5. **Actualizar el README** para incluir un enlace a Swagger UI (cuando el backend esté desplegado).

### 🔍 Pistas para investigar
- [SpringDoc OpenAPI](https://springdoc.org/)
- [Swagger Annotations](https://swagger.io/docs/specification/annotations/)
- [OpenAPI 3 Specification](https://swagger.io/specification/)

---

## 🎯 Objetivo 2 – Documento `ARCHITECTURE.md`

### ¿Qué debes aprender?
- Cómo redactar un documento de arquitectura que explique la estructura global del sistema.
- Cómo describir las decisiones técnicas, el flujo de datos y la infraestructura.

### ¿Qué debes hacer?
1. **Crear el documento** `docs/ARCHITECTURE.md` (o `docs/architecture.md`).
2. **Incluir las siguientes secciones**:
   - **Introducción**: visión general de la arquitectura.
   - **Frontend**: estructura de módulos, componentes, servicios, estado (señales), enrutamiento.
   - **Backend**: arquitectura hexagonal (capas), controladores, servicios, repositorios, DTOs, mapeadores.
   - **Base de datos**: modelo de datos, relaciones, migraciones.
   - **Comunicación**: cómo se comunican frontend y backend (HTTP/REST, ETags).
   - **Seguridad**: CSP, cabeceras, CORS, credenciales, control de concurrencia.
   - **Infraestructura y despliegue**: Docker, Kubernetes, k3s, GitOps con Flux, CI/CD.
   - **Pruebas**: unitarias, integración, E2E, rendimiento, contrato.
   - **Decisiones técnicas**: justificación del stack, trade-offs.
   - **Diagramas**: incluir los diagramas Mermaid del Documento de Diseño (contexto, clases, flujos).
3. **Revisar** que el documento sea autocontenido y claro para un nuevo desarrollador.
4. **Actualizar el README** para enlazar a `ARCHITECTURE.md`.

### 🔍 Pistas para investigar
- [Ejemplos de ARCHITECTURE.md](https://github.com/facebook/react/blob/main/ARCHITECTURE.md)
- [Documentación de arquitectura en proyectos open source](https://github.com/angular/angular/blob/main/ARCHITECTURE.md)

---

## 🎯 Objetivo 3 – Grabación de la demo (3‑5 min)

### ¿Qué debes aprender?
- Cómo grabar una demo de una aplicación web (puedes usar OBS, Loom, o herramientas similares).
- Cómo estructurar un video de demo para mostrar las funcionalidades clave de forma clara y concisa.

### ¿Qué debes hacer?
1. **Preparar el entorno** para la grabación:
   - Asegurar que la aplicación está desplegada y funcionando (local o en el clúster k3s).
   - Limpiar el estado (tareas de prueba) para empezar desde cero.
2. **Estructurar el guion** (3‑5 minutos):
   - **0:00‑0:30**: Introducción (nombre del proyecto, objetivo).
   - **0:30‑1:30**: Creación de tareas y visualización en el tablero.
   - **1:30‑2:30**: Edición in‑place, drag & drop, eliminación con confirmación.
   - **2:30‑3:30**: Etiquetas: añadir, filtrar por etiquetas, contadores.
   - **3:30‑4:30**: Modo oscuro, gráficos, sidebar con limpieza de completadas.
   - **4:30‑5:00**: Resumen y cierre (enlace al repositorio).
3. **Grabar la demo**:
   - Usar OBS Studio, Loom, o la herramienta de grabación del sistema.
   - Asegurar buena calidad de audio y video.
4. **Editar el video** si es necesario (cortar partes innecesarias, añadir subtítulos).
5. **Publicar la demo**:
   - Subir a YouTube (configurar como público o no listado) o a una plataforma similar.
   - Añadir el enlace al README del proyecto (en una sección "Demo").
6. **Crear un pequeño GIF** de las funcionalidades principales (opcional, para el README).

### 🔍 Pistas para investigar
- [OBS Studio](https://obsproject.com/) – grabación gratuita de pantalla.
- [Loom](https://www.loom.com/) – herramienta simple de grabación y compartición.
- [Cómo hacer un buen demo de software](https://www.youtube.com/watch?v=9A4_wYh7ZJk)

---

## 🎯 Objetivo 4 – Badges de calidad (Lighthouse, cobertura, etc.)

### ¿Qué debes aprender?
- Cómo generar y mostrar badges de calidad en el README.
- Cómo ejecutar Lighthouse en modo automático (opcional).

### ¿Qué debes hacer?
1. **Añadir badges al README** que reflejen el estado de calidad del proyecto:
   - **Lighthouse**: Puedes usar el servicio de [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) o ejecutarlo manualmente y fijar los resultados.
   - **Cobertura de código**: Badge de cobertura (puedes generarlo con herramientas como [Coveralls](https://coveralls.io/) o [Codecov](https://codecov.io/)).
   - **Dependencias**: Badge de dependencias seguras (ej. [Snyk](https://snyk.io/) o [Dependabot](https://github.com/dependabot)).
   - **Estado del build**: GitLab CI / GitHub Actions.
2. **Generar los badges**:
   - [Shields.io](https://shields.io/) es una excelente herramienta para crear badges personalizados.
   - Ejemplo de badge Lighthouse: `![Lighthouse Score](https://img.shields.io/badge/Lighthouse-100%25-brightgreen)`
   - Ejemplo de badge de cobertura: `![Coverage](https://img.shields.io/badge/Coverage-80%25-yellowgreen)`
3. **Actualizar el README** con los nuevos badges en la parte superior.

### 🔍 Pistas para investigar
- [Shields.io](https://shields.io/) – generador de badges.
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) – integración continua de Lighthouse.
- [Coveralls](https://coveralls.io/) – cobertura de código.
- [Codecov](https://codecov.io/) – alternativa a Coveralls.

---

## 🎯 Objetivo 5 – Preparación para el cierre formal

### ¿Qué debes hacer?
1. **Revisar el plan de estudio** (`docs/plan-de-estudio.md`) y actualizar el estado de todas las semanas.
2. **Revisar todos los documentos PRINCE2**:
   - Project Brief, Business Case, PBS, PID, Stage Plans, End Stage Reports.
   - Asegurar que están completos y actualizados.
3. **Preparar el End Project Report** (se hará en la Semana 20) – puedes comenzar a bosquejarlo.
4. **Preparar la Project Closure Notification** (se hará en la Semana 20).
5. **Actualizar el Issue Register, Lessons Log y Daily Log** con las actividades de esta semana.
6. **Hacer un commit final** con todos los cambios de documentación y preparación.

---

## ✅ Checklist de la Semana 19

- [ ] OpenAPI / Swagger configurado y documentación generada.
- [ ] Swagger UI accesible desde `http://localhost:8080/swagger-ui/index.html`.
- [ ] `ARCHITECTURE.md` redactado y completo.
- [ ] Demo grabada (3‑5 min) y publicada (YouTube o similar).
- [ ] Enlace a la demo añadido en el README.
- [ ] Badges de calidad añadidos al README (Lighthouse, cobertura, etc.).
- [ ] Plan de estudio revisado y actualizado.
- [ ] Documentos PRINCE2 revisados y al día.
- [ ] Quality Register, Lessons Log, Issue Register, Daily Log actualizados.
- [ ] README actualizado con todos los badges y enlaces.
- [ ] Commit con los cambios y push a `main`.

---

## 📝 Notas de la Semana 19

Esta semana se centra en la documentación técnica final y la preparación de la demo. La semana 19 es clave para mostrar el proyecto de forma profesional y dejar todo listo para el cierre formal en la Semana 20.

**Entregables principales:**
1. OpenAPI / Swagger para la API REST.
2. `ARCHITECTURE.md` con la descripción global del sistema.
3. Video demo de 3‑5 minutos mostrando las funcionalidades clave.
4. Badges de calidad en el README.

**Próxima semana:** Semana 20 – Cierre formal del proyecto (End Project Report, Project Closure Notification, celebración y retrospectiva).

---

*Este documento se actualizará a medida que se avance en los objetivos.*
