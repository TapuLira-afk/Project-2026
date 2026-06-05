# TaskBoard

![Status](https://img.shields.io/badge/status-en%20desarrollo-yellow)
![Angular](https://img.shields.io/badge/Angular-17+-dd0031?logo=angular)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.1-brightgreen?logo=springboot)
![Docker](https://img.shields.io/badge/Docker-ready-blue?logo=docker)
![Kubernetes](https://img.shields.io/badge/Kubernetes-pending-lightgrey?logo=kubernetes)
![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=githubactions)
![PRINCE2](https://img.shields.io/badge/Metodolog%C3%ADa-PRINCE2-purple)
![License](https://img.shields.io/badge/license-MIT-green)

Aplicación web de gestión de tareas tipo Kanban, desarrollada como proyecto de aprendizaje full‑stack con enfoque profesional.

---

## 🎯 Objetivo

TaskBoard es un proyecto de portafolio que integra un stack tecnológico moderno con una metodología de gestión de proyectos real (PRINCE2). Permite crear, visualizar, editar y mover tareas entre columnas, mientras se aplican buenas prácticas de arquitectura, testing, contenerización y despliegue continuo.

---

## 🧰 Stack tecnológico

| Capa                | Tecnología                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Frontend**        | [Angular 17+](https://angular.io), [Bootstrap 5](https://getbootstrap.com), TypeScript     |
| **Backend**         | [Spring Boot 3.4](https://spring.io/projects/spring-boot), Jav26, Spring Data JPA          |
| **Base de datos**   | H2 (desarrollo), PostgreSQL (producción/pruebas)                                           |
| **Pruebas**         | [Testcontainers](https://testcontainers.com), JUnit 5                                      |
| **Contenerización** | [Docker](https://docker.com), Docker Compose                                               |
| **Orquestación**    | [Kubernetes](https://kubernetes.io) (Minikube)                                             |
| **CI/CD**           | [GitHub Actions](https://github.com/features/actions), GitHub Container Registry           |
| **Gestión**         | [PRINCE2](https://www.axelos.com/certifications/prince2) (adaptado a proyecto unipersonal) |

---

## 🚀 Ejecución rápida (próximamente)

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/taskboard.git
cd taskboard

# Levantar con Docker Compose
docker-compose up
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
├── docs/                    # Documentación del proyecto
│   ├── plan-de-estudio.md   # Plan de 16 semanas
│   ├── architecture.md      # Arquitectura del sistema (proximamente)
│   ├── prince2/             # Documentos de gestión (Project Brief, PID, etc.)
│   └── recursos/            # Enlaces y referencias
├── k8s/                     # Manifiestos Kubernetes (próximamente)
├── docker-compose.yml       # Stack local con Docker (proximamente)
└── README.md
```

---

## 📅 Plan de aprendizaje

El desarrollo sigue un [plan de estudio de 16 semanas](docs/plan-de-estudio.md) que combina la implementación técnica con la aplicación de la metodología PRINCE2.

**Fases del proyecto:**

1. **Semanas 1‑4:** Fundamentos y primera versión funcional *(en progreso)*
2. **Semanas 5‑8:** Docker, arquitectura hexagonal, Testcontainers, CI completo
3. **Semanas 9‑12:** Kubernetes, despliegue continuo
4. **Semanas 13‑16:** Refinamiento, documentación final y cierre del proyecto

---

## 🧪 Pruebas

```bash
# Backend
cd backend
./mvnw test

# Frontend
cd frontend
ng test
```

Los tests de integración usan **Testcontainers** para arrancar una base de datos PostgreSQL real durante las pruebas.

---

## 📋 Gestión del proyecto (PRINCE2)

Este proyecto aplica PRINCE2 de forma adaptada. La documentación de gestión se encuentra en `docs/prince2/`:

- [Project Brief](docs/prince2/project-brief.md) – Definición inicial
- [Business Case](docs/prince2/business-case.md) – Justificación
- [Risk Register](docs/prince2/risk-register.md) – Registro de riesgos
- [Quality Register](docs/prince2/quality-register.md) – Control de calidad
- [Issue Register](docs/prince2/issue-register.md) – Seguimiento de problemas
- [Lessons Log](docs/prince2/lessons-log.md) – Lecciones aprendidas
- [Daily Log](docs/prince2/daily-log.md) – Registro diario de actividades

---

## 🔧 Próximos pasos

- [x] Maquetación del tablero Kanban con Angular y Bootstrap
- [x] API REST con Spring Boot y H2
- [x] Project Brief de PRINCE2
- [ ] Conexión frontend‑backend para mostrar tareas reales
- [ ] Formulario de creación y edición de tareas
- [ ] GitHub Actions CI pipeline
- [ ] Dockerización de la aplicación
- [ ] Despliegue en Kubernetes

---

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más información.

---

## 👤 Autora

**Lira Acedo Gijon** – <https://github.com/TapuLira-afk>

*Proyecto desarrollado como parte de un plan de aprendizaje full‑stack con metodología PRINCE2.*

---
