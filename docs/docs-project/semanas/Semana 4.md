---
tags:
  - pid
  - stage-plan
  - end-stage-report
  - docker
  - dockerfile
  - github-actions
  - ci-cd
  - prince2
  - documentacion
  - backend
fecha: 2026-06-13
notas:
---
---
## 🎯 Objetivo 1 – Consolidar la documentación de gestión (PID)

### ¿Qué debes aprender?
- Qué es el **PID (Project Initiation Documentation)** y cómo agrupa los documentos de inicio.
- Cómo elaborar un **Stage Plan** (plan de fase) para la siguiente etapa.

### ¿Qué debes hacer?
1. **Crear el PID** (`docs/prince2/pid.md`). No es un documento nuevo desde cero, sino una recopilación de los documentos ya existentes:
   - Project Brief
   - Business Case
   - Product Breakdown Structure (PBS)
   - Risk Register
   - Quality Register
   - Plan del proyecto (cronograma de 20 semanas)
   - Estructura del equipo (en tu caso unipersonal)
2. El PID debe incluir una sección de **Control de cambios** donde se explique cómo se gestionan las peticiones de cambio (ya lo estás haciendo con el Issue Register).
3. **Crear el Stage Plan de la Fase 2** (`docs/prince2/stage-plan-2.md`):
   - Objetivos de las semanas 5 a 8.
   - Productos que se entregarán en esa fase (Dockerfiles, docker-compose, Testcontainers, arquitectura hexagonal).
   - Hitos y fechas previstas.
   - Riesgos específicos de la fase.

---

## 🎯 Objetivo 2 – End Stage Report de la Fase 1

### ¿Qué debes aprender?
- Qué es un **End Stage Report** y qué información debe contener.
- Cómo evaluar el desempeño de una fase respecto al plan inicial.

### ¿Qué debes hacer?
1. **Crear el End Stage Report de la Fase 1** (`docs/prince2/end-stage-report-1.md`):
   - Resumen de lo realizado (semanas 1 a 4).
   - Comparación con el plan inicial (objetivos cumplidos, productos entregados).
   - Estado del Business Case (¿sigue siendo viable el proyecto?).
   - Riesgos materializados y cómo se gestionaron.
   - Lecciones aprendidas en la fase.
   - Recomendación para continuar a la siguiente fase (o no).
2. Actualizar el **Risk Register** con los nuevos riesgos identificados o los que ya no aplican.
3. Actualizar el **Lessons Log** con las lecciones recopiladas durante toda la fase.

---

## 🎯 Objetivo 3 – Dockerizar el backend (Spring Boot)

### ¿Qué debes aprender?
- Cómo crear un **Dockerfile multi‑etapa** para una aplicación Spring Boot.
- Cómo construir una imagen Docker y probarla localmente.
- La diferencia entre una imagen de build (Maven) y una imagen de ejecución (JRE).

### ¿Qué debes hacer?
1. Crear un `Dockerfile` en la raíz del proyecto backend (`backend/taskboard/Dockerfile`).
2. La primera etapa debe compilar el proyecto con Maven (usando una imagen base con Maven y JDK).
3. La segunda etapa debe copiar el JAR generado y ejecutarlo con una imagen ligera de Java (JRE, no JDK completo).
4. Construir la imagen localmente con `docker build`.
5. Ejecutar un contenedor a partir de esa imagen y verificar que la API responde en `http://localhost:8080/api/tasks`.
6. Probar que el contenedor se conecta correctamente a PostgreSQL (que está en otro contenedor o en localhost, según tu configuración).

---

## 🎯 Objetivo 4 – Configurar CI/CD con GitLab (principal)

### ¿Qué debes aprender?
- Cómo definir un pipeline en **GitLab CI** (archivo `.gitlab-ci.yml`).
- Stages: `build`, `test`, `push` a GitLab Container Registry.

### ¿Qué debes hacer?
1. Crear un archivo `.gitlab-ci.yml` en la raíz del repositorio de GitLab.
2. El pipeline debe compilar el backend con Maven, ejecutar los tests y publicar la imagen en GitLab Container Registry.
3. Subir los cambios a GitLab y verificar que el pipeline se ejecuta automáticamente.
4. (Opcional) Crear un mirror en GitHub Actions con un workflow similar para el portafolio.
---

## 📋 Petición de cambio pendiente (I14)

Si quieres avanzar en la mejora de base de datos, puedes implementar la normalización de estados (I14), pero **no es obligatorio** para esta semana. Si decides posponerla, simplemente mantén el issue como `Pendiente`.

---

## 📄 Documentación PRINCE2 asociada
2. Actualizar el ￼￼Risk Register￼￼ con los nuevos riesgos identificados o los que ya no aplican.
- **PID**: creación y consolidación de documentos.
- **Stage Plan (Fase 2)**: planificación detallada de las semanas 5‑8.
- **End Stage Report (Fase 1)**: cierre formal de la primera fase.
- **Risk Register**: revisión y actualización.
- **Lessons Log**: nuevas lecciones de la semana.
- **Daily Log**: registro diario de actividades.

---

## ✅ Checklist de la Semana 4

- [x] PID creado y revisado. ✅ 2026-06-13
- [x] Stage Plan de la Fase 2 redactado. ✅ 2026-06-13
- [x] End Stage Report de la Fase 1 completado. ✅ 2026-06-13
- [x] Risk Register actualizado. ✅ 2026-06-13
- [x] Dockerfile del backend creado y funcional. ✅ 2026-06-17
- [x] Imagen Docker construida y contenedor probado localmente. ✅ 2026-06-17
- [x] Pipeline GitLab CI configurado y funcionando ✅ 2026-06-17
- [x] Pipeline GitHub Actions (mirror) opcional ✅ 2026-06-18
- [x] Pipeline ejecutándose correctamente tras cada push. ✅ 2026-06-17
- [x] Daily Log y Lessons Log actualizados con las actividades de la semana. ✅ 2026-06-17
