# TaskBoard

![Status](https://img.shields.io/badge/status-fase%202%20en%20desarrollo-yellow)
![Angular|103](https://img.shields.io/badge/Angular-17+-dd0031?logo=angular)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.1-brightgreen?logo=springboot)
![Docker](https://img.shields.io/badge/Docker-ready-blue?logo=docker)
![GitLab CI](https://img.shields.io/badge/CI%2FCD-GitLab%20CI-orange?logo=gitlab)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql)
![PRINCE2](https://img.shields.io/badge/Metodolog%C3%ADa-PRINCE2-purple)
![License](https://img.shields.io/badge/license-MIT-green)

Aplicación web de gestión de tareas tipo Kanban, desarrollada como proyecto de aprendizaje full‑stack con enfoque profesional.

---

## 🎯 Objetivo

TaskBoard es un proyecto de portafolio que integra un stack tecnológico moderno con una metodología de gestión de proyectos real (PRINCE2). Permite crear, visualizar, editar y mover tareas entre columnas, mientras se aplican buenas prácticas de arquitectura, testing, contenerización y despliegue continuo.

---

## 🧰 Stack tecnológico

| Capa                | Tecnología                                                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**        | [Angular 17+](https://angular.io), [Bootstrap 5](https://getbootstrap.com), TypeScript                                              |
| **Backend**         | [Spring Boot 3.4](https://spring.io/projects/spring-boot), Java 21, Spring Data JPA                                                 |
| **Base de datos**   | [PostgreSQL 16](https://www.postgresql.org)                                                                                         |
| **Pruebas**         | [Testcontainers](https://testcontainers.com), JUnit 5 (próximamente)                                                                |
| **Contenerización** | [Docker](https://docker.com), Docker Compose                                                                                        |
| **Orquestación**    | [Kubernetes](https://kubernetes.io) (Minikube – pendiente)                                                                          |
| **CI/CD**           | [GitLab CI](https://docs.gitlab.com/ee/ci/) (principal), [GitHub Actions](https://github.com/features/actions) (mirror – pendiente) |
| **Gestión**         | [PRINCE2](https://www.axelos.com/certifications/prince2) (adaptado a proyecto unipersonal)                                          |

---

## 🚀 Ejecución rápida

```bash
# Clonar el repositorio
git clone https://github.com/TapuLira-afk/taskboard.git
cd taskboard

# Levantar el stack con Docker Compose
docker compose up -d --build
```

Aplicación disponible en:

- Frontend: `http://localhost:4200`
- Backend API: `http://localhost:8080/api/tasks`

---

## 📁 Estructura del proyecto

``` text
TaskBoard/
├── frontend/                # Aplicación Angular + Bootstrap
├── backend/                 # API REST Spring Boot
│   ├── taskboard/
│   │   ├── src/main/resources/init.sql   # Script de inicialización de la BD
│   │   └── Dockerfile                   # Imagen multi‑etapa
├── docs/                    # Documentación del proyecto
│   ├── plan-de-estudio.md   # Plan de 20 semanas
│   ├── design.md            # Diseño funcional, técnico y de clases
│   ├── prince2/             # Documentos de gestión PRINCE2 (Project Brief, Business Case, PBS, registros, PID, Stage Plans, End Stage Report)
│   ├── recursos/            # Enlaces y referencias
│   └── apuntes/             # Notas de estudio (opcional)
├── .gitlab-ci.yml           # Pipeline CI/CD principal
├── .github/workflows/       # Pipeline mirror en GitHub Actions (pendiente)
├── compose.yaml             # Stack local con Docker
└── README.md
```

---

## 📅 Plan de aprendizaje

El desarrollo sigue un [plan de estudio de 20 semanas](docs/plan-de-estudio.md) que combina la implementación técnica con la aplicación de la metodología PRINCE2.

**Fases del proyecto:**

1. **Fase 1 (Semanas 1‑4):** Fundamentos y primera versión funcional ✅ **completada**
2. **Fase 2 (Semanas 5‑8):** Docker, arquitectura hexagonal, Testcontainers, CI/CD con GitLab *(en progreso)*
3. **Fase 3 (Semanas 9‑12):** Kubernetes, despliegue continuo
4. **Fase 4 (Semanas 13‑16):** Seguridad, infraestructura como código, documentación técnica
5. **Fase 5 (Semanas 17‑20):** Extensiones, consolidación y cierre

---

## 🧪 Pruebas y CI/CD

El pipeline de **GitLab CI** se ejecuta automáticamente en cada push a la rama principal:

```yaml
stages:
  - build
  - test
```

El job de test levanta un servicio PostgreSQL, ejecuta el script `init.sql` para crear el tipo ENUM `status_task` y la tabla `task`, arranca la aplicación Spring Boot con el perfil `test` y realiza un smoke test con `curl`.

Los tests de integración con **Testcontainers** se implementarán en la Fase 2 (semanas 6‑7).

---

## 📋 Gestión del proyecto (PRINCE2)

Este proyecto aplica PRINCE2 de forma adaptada. La documentación de gestión se encuentra en `docs/prince2/`:

- [Project Brief](docs/prince2/project-brief.md) – Definición inicial
- [Business Case](docs/prince2/business-case.md) – Justificación
- [Product Breakdown Structure](docs/prince2/pbs.md) – Desglose de productos
- [Risk Register](docs/prince2/risk-register.md) – Registro de riesgos
- [Quality Register](docs/prince2/quality-register.md) – Control de calidad
- [Issue Register](docs/prince2/issue-register.md) – Seguimiento de problemas
- [Lessons Log](docs/prince2/lessons-log.md) – Lecciones aprendidas
- [Daily Log](docs/prince2/daily-log.md) – Registro diario de actividades
- [PID (Project Initiation Documentation)](docs/prince2/pid.md) – Documentación de inicio
- [Stage Plan Fase 2](docs/prince2/stage-plan-2.md) – Plan de la fase actual
- [End Stage Report Fase 1](docs/prince2/end-stage-report-1.md) – Cierre de la primera fase

---

## 🔧 Próximos pasos

- [x] Maquetación del tablero Kanban con Angular y Bootstrap
- [x] API REST con Spring Boot y H2
- [x] Migración a PostgreSQL con tipo ENUM nativo
- [x] Project Brief, Business Case, PBS y registros PRINCE2
- [x] Conexión frontend‑backend y formulario modal con validaciones
- [x] Respuestas HTTP adecuadas (ResponseEntity, 201, 404, 204)
- [x] Dockerización del backend y frontend, stack con Docker Compose
- [x] Pipeline CI/CD funcional en GitLab
- [ ] Pipeline mirror en GitHub Actions
- [ ] Arquitectura hexagonal completa en el backend
- [ ] Tests de integración con Testcontainers
- [ ] Publicación de imágenes en GitLab Container Registry
- [ ] Despliegue en Kubernetes (Minikube)

---

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más información.

---

## 👤 Autor

**Lira Acedo Gijón** – [TapuLira-afk](https://github.com/TapuLira-afk)

*Proyecto desarrollado como parte de un plan de aprendizaje full‑stack con metodología PRINCE2.*
