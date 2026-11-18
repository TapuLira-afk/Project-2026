---
tags:
  - prince2
  - pid
created: 2026-06-13
---

# Project Initiation Documentation (PID) – TaskBoard

Documento que consolida toda la información de inicio del proyecto y sirve como referencia base para la toma de decisiones durante el resto de fases.

## 1. Definición del proyecto
- **Nombre del proyecto:** TaskBoard
- **Tipo de proyecto:** Desarrollo de software (aprendizaje práctico)
- **Descripción:** Aplicación web de gestión de tareas tipo Kanban con stack full-stack (Angular, Spring Boot, PostgreSQL, Docker, Kubernetes) y gestión de proyecto según PRINCE2 adaptado.

## 2. Documentos que componen el PID
Los siguientes documentos forman parte integral de este PID. Se referencian aquí y se almacenan en la carpeta `docs/prince2/`:

| Documento | Ubicación | Descripción breve |
|-----------|-----------|-------------------|
| **Project Brief** | `project-brief.md` | Definición inicial, productos esperados, riesgos preliminares |
| **Business Case** | `business-case.md` | Justificación económica y estratégica del proyecto |
| **Product Breakdown Structure (PBS)** | `pbs.md` | Desglose jerárquico de todos los productos del proyecto |
| **Risk Register** | `risk-register.md` | Identificación y gestión de riesgos y oportunidades |
| **Quality Register** | `quality-register.md` | Comprobaciones de calidad planificadas y realizadas |
| **Issue Register** | `issue-register.md` | Problemas, peticiones de cambio y su estado |
| **Lessons Log** | `lessons-log.md` | Lecciones aprendidas durante el proyecto |

## 3. Estructura del equipo
Al ser un proyecto unipersonal, todos los roles PRINCE2 son asumidos por la misma persona, con separación lógica de responsabilidades:

| Rol PRINCE2 | Asignado a | Responsabilidades |
|-------------|------------|-------------------|
| **Executive** | PM | Aprobar fases, autorizar cierre, revisar informes |
| **Project Manager** | PM | Planificar, ejecutar, controlar, documentar |
| **Team Manager / Developer** | PM | Desarrollar, probar, desplegar |

## 4. Plan del proyecto (cronograma)

Duración total: 20 semanas (5 fases de 4 semanas)

| **Fase 2** | 5‑8     | Docker, arquitectura hexagonal, Testcontainers, CI            | Aplicación dockerizada + pipeline CI funcionando        |
| ---------- | ------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| Fase       | Semanas | Objetivo principal                                            | Hito principal                                          |
| **Fase 1** | 1‑4     | Fundamentos y primera versión funcional                       | API REST + frontend conectado + documentación de inicio |
| **Fase 3** | 9‑12    | Kubernetes, despliegue continuo                               | App desplegada en clúster K8s local                     |
| **Fase 4** | 13‑16   | Seguridad, infraestructura como código, documentación técnica | Documentación completa + demo grabada                   |
| **Fase 5** | 17‑20   | Extensiones y consolidación (opcional)                        | Funcionalidades extra, cierre formal                    |

## 5. Control de cambios
Cualquier modificación al alcance, productos o planificación del proyecto se gestiona a través del **Issue Register** (`issue-register.md`):

1. Se registra una nueva entrada de tipo **Petición de cambio** con su descripción y justificación.
2. Se evalúa el impacto (prioridad, esfuerzo, riesgos).
3. Si se aprueba, se planifica su implementación y se actualizan los documentos afectados (PBS, planes de fase, etc.).
4. El cambio aprobado se incorpora al proyecto y se refleja en el **Lessons Log** y en el **Daily Log**.

## 6. Registros de gestión activos
Durante toda la ejecución se mantienen actualizados los siguientes registros:

- **Daily Log** – Actividades diarias y decisiones.
- **Issue Register** – Problemas y peticiones de cambio.
- **Lessons Log** – Lecciones aprendidas.
- **Quality Register** – Comprobaciones de calidad.

## 7. Aprobación del PID
Este documento ha sido revisado y aprobado para dar inicio formal a la ejecución del proyecto.

| Rol | Firma | Fecha |
|-----|-------|-------|
| Executive / Project Manager | PM | 13/06/2026 |

---

*Este PID se actualizará si se producen cambios significativos en el alcance o en las condiciones del proyecto.*