---
tags:
fecha: 2026-06-29
notas:
---
---
Aquí tienes los objetivos de la **Semana 7**, perteneciente a la **Fase 2: Docker, arquitectura hexagonal, Testcontainers y CI/CD** del plan extendido a 20 semanas.

---

## 🎯 Objetivo 1 – Implementar Testcontainers para pruebas de integración reales

### ¿Qué debes aprender?
- Qué es **Testcontainers** y cómo permite arrancar contenedores reales de PostgreSQL durante los tests.
- Cómo configurar Testcontainers en un proyecto Spring Boot con Maven.
- La diferencia entre tests unitarios (Mockito), tests de integración con H2 y tests de integración con base de datos real (Testcontainers).

### ¿Qué debes hacer?
1. Añadir las dependencias de Testcontainers en el `pom.xml` (testcontainers-bom, testcontainers-postgresql, junit-jupiter).
2. Crear una clase de prueba de integración (por ejemplo, `TaskRepositoryTest`) en `src/test/java/` que use `@Testcontainers` y `@Container` para levantar un PostgreSQL real.
3. Configurar las propiedades de conexión dinámicamente usando `@DynamicPropertySource` para que Spring Boot se conecte al contenedor de PostgreSQL.
4. Escribir pruebas que verifiquen las operaciones CRUD reales contra la base de datos (guardar, buscar, actualizar, eliminar).
5. Ejecutar los tests con `mvn test` y verificar que el contenedor de PostgreSQL se arranca y se detiene automáticamente.

---

## 🎯 Objetivo 2 – Integrar Testcontainers en el pipeline de GitLab CI

### ¿Qué debes aprender?
- Cómo configurar **Docker-in-Docker (DinD)** en GitLab CI para que los jobs puedan ejecutar contenedores.
- Cómo adaptar el job `backend:test` (o crear uno nuevo) para que ejecute los tests de integración con Testcontainers.

### ¿Qué debes hacer?
1. Añadir el servicio `docker:24.0.5-dind` al job que ejecutará los tests de integración.
2. Configurar las variables de entorno necesarias (`DOCKER_HOST`, `DOCKER_TLS_CERTDIR`, etc.) para que Docker funcione dentro del job.
3. Modificar el script del job para que ejecute `mvn test` (o `mvn verify`) incluyendo los tests de integración.
4. Verificar en el pipeline de GitLab que los tests de integración se ejecutan correctamente contra el contenedor PostgreSQL levantado por Testcontainers.

---

## 🎯 Objetivo 3 – Completar pruebas unitarias de todos los servicios y componentes principales

### ¿Qué debes aprender?
- Asegurar que la cobertura de pruebas unitarias (backend con JaCoCo, frontend con Istanbul/Vitest) alcanza al menos el 80% en las capas principales.
- Cómo generar y visualizar reportes de cobertura.

### ¿Qué debes hacer?
1. **Backend**: ejecutar `mvn test jacoco:report` y revisar el reporte generado en `target/site/jacoco/index.html`. Identificar qué métodos o clases no están cubiertos.
2. **Frontend**: ejecutar `npx vitest run --coverage` y revisar el reporte en `coverage/index.html`.
3. Escribir los tests unitarios que falten para cubrir los casos no probados (por ejemplo, `GlobalExceptionHandler`, `TaskRestMapper`, `ApiError`, etc.).
4. Añadir los badges de cobertura al `README.md` (opcional pero recomendable para el portafolio).

---

## 🔧 Peticiones de cambio pendientes

- **I14** – Normalizar estados en tabla independiente (opcional, sigue pendiente).
- **I20** – Pipeline mirror en GitHub Actions (opcional, puedes retomarlo si tienes tiempo).
- **I44** – Mejoras visuales con Bootstrap y nuevas funcionalidades (planificado para Semana 11, no es urgente ahora).

---

## 📄 Documentación PRINCE2 asociada

- **Quality Register**: añade comprobaciones para Testcontainers (Q53), la integración en el pipeline (Q54) y la cobertura de pruebas (Q55).
- **PBS**: marca como completados los puntos 1.4.2 (Testcontainers) y 1.5.1/1.5.2 (CI/CD con GitLab).
- **Daily Log**: registra las actividades diarias.
- **Lessons Log**: refleja lo aprendido sobre Testcontainers, Docker-in-Docker y reportes de cobertura.

---

## ✅ Checklist de la Semana 7

- [x] Testcontainers configurado en el `pom.xml`. ✅ 2026-06-30
- [x] Pruebas de integración con PostgreSQL real implementadas y pasando localmente. ✅ 2026-06-30
- [x] Pipeline de GitLab CI adaptado con Docker-in-Docker para ejecutar Testcontainers. ✅ 2026-06-30
- [x] Tests de integración ejecutándose correctamente en el pipeline. ✅ 2026-07-01
- [x] Cobertura de pruebas unitarias backend ≥ 80% (JaCoCo). ✅ 2026-07-01
- [x] Cobertura de pruebas unitarias frontend ≥ 80% (Istanbul/Vitest). ✅ 2026-07-01
- [x] Quality Register, Daily Log y Lessons Log actualizados. ✅ 2026-07-01

---
