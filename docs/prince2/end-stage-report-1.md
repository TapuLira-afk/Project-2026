# End Stage Report – Fase 1: Fundamentos y primera versión funcional

Informe de cierre de la primera fase del proyecto TaskBoard, que abarca las semanas 1 a 5.

## 1. Resumen de la fase

La Fase 1 se centró en establecer las bases del proyecto: construir el frontend y el backend inicial, conectar ambas partes, aplicar los primeros principios SOLID, migrar la base de datos a PostgreSQL, dockerizar la aplicación, configurar los pipelines de CI/CD (GitLab CI y GitHub Actions) y crear toda la documentación de gestión según PRINCE2. Además, se iniciaron las pruebas unitarias del backend.

## 2. Comparación con el plan inicial

| Concepto                                                     | Planificado          | Realizado                       | Estado     |
| ------------------------------------------------------------ | -------------------- | ------------------------------- | ---------- |
| Frontend Angular + Bootstrap                                 | Semana 1             | Completado (Q01 ✅)              | ✅          |
| Backend Spring Boot + H2 + GET /api/tasks                    | Semana 1             | Completado (Q02 ✅)              | ✅          |
| Conexión frontend‑backend + CORS                             | Semana 2             | Completado (Q03 ✅)              | ✅          |
| Formulario modal de creación de tareas                       | Semana 2             | Completado (Q04 ✅)              | ✅          |
| Aplicación de SRP y DIP en backend                           | Semana 2             | Completado (L09)                | ✅          |
| Aplicación de SRP y DIP en frontend (tokens)                 | Semana 2‑3           | Completado (L09, L13, L14)      | ✅          |
| Documentación PRINCE2 (Brief, Business Case, PBS, registros) | Semanas 1‑3          | Completado (Q06 ✅)              | ✅          |
| Diseño funcional, técnico y de clases (design.md)            | Semana 3             | Completado (Q07 ✅)              | ✅          |
| Migración a PostgreSQL                                       | Semana 3             | Completado (Q10 ✅, L15)         | ✅          |
| GitLab (cuenta, proyecto, exploración)                       | Semana 3             | Completado (Q11 ✅, L16)         | ✅          |
| Validaciones del formulario                                  | Semana 3             | Completado (Q08 ✅)              | ✅          |
| Respuestas HTTP adecuadas                                    | Semana 3             | Completado (Q09 ✅)              | ✅          |
| Dockerfile del backend (multi-etapa)                         | Semana 4             | Completado (Q14 ✅, L19)         | ✅          |
| Docker Compose + red explícita                               | Semana 4             | Completado (Q15 ✅, L17, L18)    | ✅          |
| Pipeline GitLab CI/CD (build + smoke test)                   | Semana 4             | Completado (Q16 ✅, L20)         | ✅          |
| Pipeline mirror en GitHub Actions                            | Semana 5             | Completado (Q17 ✅, L22)         | ✅          |
| Secretos en GitHub Actions                                   | Semana 5             | Completado (Q20 ✅, L23)         | ✅          |
| Variables en GitLab CI                                       | Semana 5             | Completado (Q21 ✅, L24)         | ✅          |
| Dockerfile seguro (permisos, usuario no root)                | Semana 5             | Completado (Q18 ✅, L25)         | ✅          |
| Externalización de credenciales                              | Semana 5             | Completado (Q19 ✅, L26)         | ✅          |
| Pruebas unitarias iniciales (backend)                        | Semana 5             | Iniciadas (Q31‑Q34 ✅)           | ✅          |
| Dockerizar frontend (Dockerfile Angular)                     | Fase 2 (planificado) | No iniciado                     | Según plan |
| Arquitectura hexagonal completa                              | Fase 2 (planificado) | No iniciado                     | Según plan |

**Grado de cumplimiento:** 100% de los objetivos planificados para la Fase 1, incluyendo Docker, CI/CD (GitLab + GitHub Actions), seguridad de contenedores, externalización de credenciales y pruebas unitarias iniciales del backend.

## 3. Productos entregados

Se han completado todos los productos planificados para esta fase, recogidos en el Quality Register:

- **Frontend funcional** con tablero Kanban, modal de creación y validaciones reactivas.
- **Backend funcional** con API REST completa (CRUD) y respuestas HTTP adecuadas (201, 204, 404, 400, 500).
- **Base de datos PostgreSQL** con tipo ENUM nativo (`status_task`) y tabla `task`.
- **Arquitectura limpia** con separación de responsabilidades (servicio `TaskService`, `TaskManagementService`, `RequestTaskDataModalService`).
- **Documentación de gestión PRINCE2**: Project Brief, Business Case, PBS, Risk Register, Quality Register, Issue Register, Lessons Log, Daily Log, PID, Stage Plan Fase 2.
- **Documentación técnica**: `design.md` con diagramas Mermaid, justificación del stack, diseño funcional; guía de referencia SOLID.
- **Dockerfile del backend** multi-etapa (Maven + JRE) con usuario no privilegiado y permisos de solo lectura.
- **Docker Compose** con red explícita (`taskboard-net`) y tres servicios (frontend, backend, database).
- **Pipeline GitLab CI/CD** con stages `build` y `test` (smoke test con `curl`), más publicación de imágenes en Container Registry.
- **Pipeline mirror en GitHub Actions** con servicio PostgreSQL, secretos y smoke test.
- **Pruebas unitarias iniciales** de la capa de servicio del backend (`TaskServiceImplTest` con JUnit 5 y Mockito).

## 4. Estado del Business Case

El proyecto sigue siendo viable. Los beneficios esperados (aprendizaje técnico, portafolio profesional, dominio de PRINCE2) se están materializando según lo previsto. No se han identificado desviaciones que comprometan la continuidad.

**Recomendación:** Continuar a la Fase 2.

## 5. Riesgos y problemas

| ID | Riesgo/Problema | Estado | Acción |
|----|-----------------|--------|--------|
| R01 | Falta de experiencia en Kubernetes | Activo | Se abordará en Fase 3; se estudiará Minikube previamente |
| R02 | Sobrecarga por cantidad de tecnologías | Controlado | La planificación semanal ha sido efectiva |
| R03 | Tiempo insuficiente | Controlado | Dedicación de 15‑20h semanales mantenida |
| R04 | Curva de aprendizaje de Docker y CI/CD | Controlado | Resuelto con documentación oficial y prueba‑error |
| R05 | Complejidad de mantener dos pipelines (GitLab + GitHub) | Controlado | Se documentó el proceso y se reutilizan configuraciones |
| I01‑I26 | Diversos problemas técnicos | Resueltos | Documentados en el Issue Register (I01‑I26) |
| I14 | Normalizar estados en tabla independiente | Pendiente | Mejora opcional para Fase 2 o posterior |

**Issues resueltos en esta fase (I01–I26):** 26 issues, entre los que destacan:

- **I01**: Error al arrancar Spring Boot por método `findByIdTasks` no válido.
- **I02**: `Cannot read properties of undefined` en Board component.
- **I05‑I07**: Implementación del guardado desde el modal, validaciones y respuestas HTTP adecuadas.
- **I13‑I14**: Error NG0201 y autenticación PostgreSQL por espacio en blanco.
- **I15‑I17**: Errores en el pipeline de GitLab (`psql`, conexión a BD, validación de esquema).
- **I18**: Configuración del pipeline mirror en GitHub Actions.
- **I19**: Inclusión de pruebas unitarias exhaustivas.
- **I20‑I21**: Autenticación en GitHub Actions y `psql`.
- **I22**: Advertencia de SonarQube sobre permisos en el Dockerfile.
- **I23**: Contraseña de PostgreSQL en texto plano en `application.properties`.
- **I24**: Error al servir Angular con Nginx (subcarpeta `browser`).
- **I25**: Error 403 por configuración de CORS.
- **I26**: Error de conexión a PostgreSQL en GitLab CI (perfil no activado).

## 6. Lecciones aprendidas

Se han registrado **26 lecciones** en el Lessons Log durante esta fase (L01–L26):

- **L01** **Error** – *Revisar las anotaciones de mapeo en controladores REST* (`@GetMapping` sin ruta).
- **L02** **Error** – *Verificar convenciones de nombres en repositorios Spring Data JPA* (`findByIdTasks`).
- **L03** **Error** – *Inicializar siempre arrays vacíos en componentes Angular que consumen APIs*.
- **L04** **Error** – *Evitar iteraciones sobre datos asíncronos fuera del callback de respuesta*.
- **L05** **Éxito** – *Habilitar CORS en desarrollo de forma segura y limitada*.
- **L06** **Éxito** – *Diseñar correctamente el flujo de datos entre modal y componente padre*.
- **L07** **Mejora** – *Aplicar validaciones reactivas en formularios Angular mejora la calidad de los datos*.
- **L08** **Éxito** – *Aprender a utilizar modales con ng‑bootstrap para formularios de creación/edición*.
- **L09** **Mejora** – *Aplicar los principios SOLID SRP y DIP en el proyecto (backend y frontend)*.
- **L10** **Éxito** – *Documentar el diseño funcional, técnico y de clases antes de continuar el desarrollo*.
- **L11** **Éxito** – *Elaborar una guía de referencia de SOLID basada en el propio proyecto*.
- **L12** **Error** – *La migración a PostgreSQL requiere coherencia exacta en credenciales*.
- **L13** **Éxito** – *La separación de responsabilidades en Angular (tokens + interfaces) facilita la escalabilidad*.
- **L14** **Error** – *Los tokens de inyección deben proveerse en el ámbito adecuado (global si lo usan servicios root)*.
- **L15** **Éxito** – *Levantar PostgreSQL en un contenedor Docker simplifica la configuración del entorno de desarrollo*.
- **L16** **Éxito** – *Explorar GitLab como plataforma complementaria de DevOps*.
- **L17** **Éxito** – *Orquestar servicios con Docker Compose y redes externas simplifica el entorno de desarrollo*.
- **L18** **Éxito** – *Las redes externas en Docker permiten conectar contenedores creados por separado*.
- **L19** **Éxito** – *Crear un Dockerfile multi‑etapa para una aplicación Spring Boot*.
- **L20** **Éxito** – *Aprender a usar y construir un pipeline de CI/CD en GitLab para una aplicación Spring Boot con PostgreSQL*.
- **L21** **Error** – *El tipo de dato `SERIAL` en PostgreSQL se mapea a `Integer` en Java, no a `Long`*.
- **L22** **Éxito** – *Configurar y depurar un pipeline en GitHub Actions con servicios PostgreSQL*.
- **L23** **Éxito** – *Usar secretos en GitHub Actions para información sensible*.
- **L24** **Éxito** – *Declarar y usar variables en GitLab CI para pasar credenciales a los jobs*.
- **L25** **Mejora** – *Construir imágenes Docker seguras eliminando permisos de escritura innecesarios*.
- **L26** **Mejora** – *Externalizar la configuración sensible en Spring Boot mediante variables de entorno*.

El detalle completo está en `lessons-log.md`.

## 7. Plan para la siguiente fase

Se ha elaborado el **Stage Plan de la Fase 2** (`stage-plan-2.md`), cuyos objetivos principales son:

- Dockerizar el frontend (Dockerfile multi‑etapa Node + Nginx).
- Completar la arquitectura hexagonal (separación `domain`, `application`, `infrastructure`).
- Implementar Testcontainers para pruebas de integración con PostgreSQL real.
- Ampliar la cobertura de pruebas unitarias (backend y frontend).
- Configurar JaCoCo (backend) y cobertura en Vitest (frontend).
- Migrar de Karma/Jasmine a Vitest.
- Desplegar en Minikube (manifiestos de Kubernetes: Deployment, Service, StatefulSet, Ingress, ConfigMap, Secret, PVC).
- Continuar con la integración de Pact (contract testing).

## 8. Aprobación del cierre de fase

| Rol | Firma | Fecha |
|-----|-------|-------|
| Executive / Project Manager | PM | 18/06/2026 |

---

*Este informe se archiva en `docs/prince2/end-stage-report-1.md` y sirve como entrada para la auditoría final del proyecto.*