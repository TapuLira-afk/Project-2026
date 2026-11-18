# Stage Plan – Fase 2: Docker, arquitectura hexagonal, Testcontainers y CI/CD con GitLab

Plan detallado para la segunda fase del proyecto TaskBoard, que abarca las semanas 5 a 8.

## 1. Objetivos de la fase

- **Dockerizar** el backend (Spring Boot) y el frontend (Angular) con imágenes multi‑etapa.
- Crear un archivo `docker-compose.yml` que levante todo el stack (frontend, backend, PostgreSQL).
- Publicar las imágenes en **GitLab Container Registry** (principal) y opcionalmente en **GitHub Container Registry** (mirror para portafolio).
- Completar la migración a **Arquitectura Hexagonal** en el backend (puertos y adaptadores).
- Aplicar exhaustivamente los principios **SOLID** en la nueva estructura.
- Implementar pruebas de integración con **Testcontainers** usando PostgreSQL real.
- Configurar un pipeline **CI/CD completo en GitLab CI** (`.gitlab-ci.yml`) que compile, ejecute tests (incluidos Testcontainers) y publique imágenes en GitLab Container Registry.
- Como mirror para el portafolio, mantener un workflow equivalente en **GitHub Actions** (`.github/workflows/ci.yml`).
- Desplegar la aplicación en un clúster local de **Kubernetes (Minikube)** con manifiestos YAML básicos.

## 2. Productos a entregar

| Producto | Descripción | Responsable |
|----------|-------------|-------------|
| Dockerfile (backend) | Imagen multi‑etapa para Spring Boot | PM |
| Dockerfile (frontend) | Imagen multi‑etapa para Angular con Nginx | PM |
| docker-compose.yml | Orquestación local de los tres servicios | PM |
| Imágenes en GitLab Container Registry | Backend y frontend publicados en `registry.gitlab.com/tu-usuario/taskboard` | PM |
| Imágenes en GHCR (opcional) | Mismas imágenes publicadas en `ghcr.io/tu-usuario` como mirror | PM |
| Arquitectura Hexagonal | Separación completa en puertos (interfaces) y adaptadores (controladores, repositorios) | PM |
| Tests con Testcontainers | Pruebas de integración que arranquen un contenedor PostgreSQL real | PM |
| `.gitlab-ci.yml` | Pipeline CI/CD en GitLab con stages de build, test, push | PM |
| `.github/workflows/ci.yml` | Workflow mirror en GitHub Actions | PM |
| Manifiestos Kubernetes | Deployments, Services, ConfigMaps, Secrets, Ingress para Minikube | PM |
| Stage Plan Fase 2 | Este documento | PM |
| End Stage Report Fase 1 | Informe de cierre de la fase anterior | PM |

## 3. Hitos y fechas previstas

| Hito                                             | Fecha prevista | Criterio de aceptación                                                                     |
| ------------------------------------------------ | -------------- | ------------------------------------------------------------------------------------------ |
| Backend dockerizado                              | Semana 4       | Imagen construida y contenedor funcionando en `localhost:8080`                             |
| Frontend dockerizado                             | Semana 5       | Imagen construida y servida por Nginx en `localhost:4200`                                  |
| Docker Compose funcional                         | Semana 5       | `docker-compose up` levanta todo el stack sin errores                                      |
| Imágenes publicadas en GitLab Container Registry | Semana 7       | Imágenes disponibles en `registry.gitlab.com/tu-usuario/taskboard-backend` y `...frontend` |
| Arquitectura Hexagonal completada                | Semana 6       | Backend estructurado en puertos y adaptadores, con tests de casos de uso                   |
| Tests con Testcontainers pasando                 | Semana 7       | Pipeline ejecuta tests con PostgreSQL real sin fallos                                      |
| Pipeline GitLab CI completo                      | Semana 7       | `.gitlab-ci.yml` compila, prueba y publica imágenes automáticamente en GitLab              |
| Pipeline GitHub Actions (mirror)                 | Semana 7       | Workflow equivalente funcionando en GitHub                                                 |
| Aplicación desplegada en Minikube                | Semana 8       | Pods en estado Running, aplicación accesible desde Ingress                                 |
| Documentación de fase actualizada                | Semana 8       | Quality Register, Risk Register y Lessons Log al día                                       |

## 4. Riesgos de la fase

| ID | Riesgo | Probabilidad | Impacto | Respuesta |
|----|--------|-------------|---------|-----------|
| R06 | Complejidad de la arquitectura hexagonal para el alcance actual | Media | Medio | Implementar incrementalmente; priorizar la separación de puertos y adaptadores sin sobre‑diseñar |
| R07 | Fallos de conexión entre contenedores en Docker Compose | Media | Alto | Verificar las redes y variables de entorno con `docker inspect` y logs |
| R08 | Testcontainers no funcione en el runner de GitLab CI | Alta | Alto | Usar un runner con soporte Docker (`docker-in-docker` o `docker:dind`) y configurar los permisos necesarios |
| R09 | Minikube no arranque por falta de recursos | Baja | Alto | Alternativa: usar `kind` (Kubernetes in Docker) o un clúster cloud gratuito |
| R10 | Problemas de autenticación en GitLab Container Registry | Media | Medio | Configurar secrets en GitLab CI (`CI_REGISTRY_USER`, `CI_REGISTRY_PASSWORD`) y seguir la guía oficial |
| R11 | Configuración de runners de GitLab (compartidos vs específicos) | Media | Medio | Usar runners compartidos de GitLab.com; si fallan, evaluar runners locales |

## 5. Dependencias externas

- **GitLab CI/CD**: disponibilidad de runners compartidos y minutos de ejecución gratuitos.
- **GitLab Container Registry**: acceso autenticado desde el pipeline.
- **GitHub Actions**: disponibilidad para el pipeline mirror.
- **Docker Hub**: disponibilidad de imágenes base (`eclipse-temurin`, `nginx`, `postgres`).
- **Minikube / kind**: funcionamiento correcto en el entorno local del PM.

## 6. Recursos

- **Personal:** 1 persona (PM / Developer).
- **Tiempo estimado:** 15‑20 horas semanales durante 4 semanas.
- **Herramientas:** Docker Desktop, Minikube (o kind), GitLab, GitHub.

## 7. Control y seguimiento

- **Revisión semanal** del progreso respecto a este plan (comparación hitos planificados vs reales).
- **Actualización continua** del Daily Log, Issue Register y Lessons Log.
- **End Stage Report** al finalizar la semana 8 para evaluar el desempeño de la fase y recomendar la continuación a la Fase 3.

---

*Este plan se revisará y ajustará al final de la fase.*