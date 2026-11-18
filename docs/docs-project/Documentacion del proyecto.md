# Plan de estudio – TaskBoard (20 semanas)

## 🗓️ Estructura general

| Fase   | Semanas | Objetivo principal                                                             | Estado       |
| ------ | ------- | ------------------------------------------------------------------------------ | ------------ |
| Fase 1 | 1‑4     | Fundamentos y primera versión funcional                                        | ✅ Completada |
| Fase 2 | 5‑8     | Docker, arquitectura hexagonal, Testcontainers, CI/CD con GitLab               | ✅ Completada |
| Fase 3 | 9‑12    | Kubernetes, despliegue continuo (GitOps), pruebas avanzadas y mejoras visuales | ✅ Completada |
| Fase 4 | 13‑16   | Mejoras visuales avanzadas, E2E, caching y documentación                       | ✅ Completada |
| Fase 5 | 17‑20   | Extensiones, consolidación y cierre                                            | ✅ Completada |

---

### Fase 1 – Fundamentos y primera versión funcional (Semanas 1‑4) ✅

**Semana 1**
- Angular + Bootstrap (tablero estático)
- Spring Boot + H2 + endpoint GET
- GitHub repo + Project Brief PRINCE2

**Semana 2**
- Conexión frontend‑backend con HttpClient, CORS
- Formulario modal de creación de tareas (POST) con ng‑bootstrap
- Principios SOLID aplicados en backend (capa de servicio)
- Business Case y PBS

**Semana 3**
- Diseño funcional, técnico y de clases (`design.md` con diagramas Mermaid)
- Migración a PostgreSQL (contenedor Docker, tipo ENUM `status_task`, tabla `task` manual)
- Primer contacto con GitLab (cuenta, proyecto, exploración)
- Validaciones del formulario (I06), respuestas HTTP adecuadas (I07)

**Semana 4**
- Dockerización del backend (Dockerfile multi‑etapa, `compose.yaml`, red externa)
- Pipeline CI/CD en GitLab (`.gitlab-ci.yml`: build + test con servicio PostgreSQL, smoke test)
- Documentación PRINCE2 (PID, Stage Plan Fase 2, End Stage Report Fase 1)
- Pruebas unitarias básicas con JUnit para `TaskServiceImpl`

---

### Fase 2 – Docker, arquitectura hexagonal, Testcontainers y CI/CD (Semanas 5‑8) ✅

**Semana 5**
- Dockerizar el frontend (Dockerfile multi‑etapa con Nginx)
- Completar `docker‑compose.yml` con los tres servicios (frontend, backend, PostgreSQL)
- Publicar imágenes en GitLab Container Registry
- **Pruebas unitarias backend**: JUnit + Mockito para `TaskServiceImpl`

**Semana 6**
- Completar migración a Arquitectura Hexagonal (puertos y adaptadores)
- Aplicar SOLID exhaustivamente en la nueva estructura
- **Pruebas unitarias backend**: tests para el controlador (`@WebMvcTest` y MockMvc)
- **Pruebas unitarias frontend**: tests para servicios Angular (Vitest, HttpClientTestingModule) y componentes (TestBed)

**Semana 7**
- Testcontainers: pruebas de integración que arrancan un contenedor PostgreSQL real
- Ampliar pipeline de GitLab CI para ejecutar Testcontainers (Docker-in-Docker)
- **Cobertura de código**: JaCoCo (backend) y Vitest (frontend). Umbral del 80% en frontend.
- Completar pruebas unitarias de todos los servicios y componentes principales.

**Semana 8**
- Desplegar aplicación en Kubernetes local (Minikube) con manifiestos YAML
- Configurar Ingress, secrets, ConfigMaps, StatefulSet para PostgreSQL
- Implementar liveness y readiness probes
- **End Stage Report de la Fase 2**

---

### Fase 3 – Kubernetes, despliegue continuo, pruebas avanzadas y mejoras visuales (Semanas 9‑12) ✅

**Semana 9** *(completada)*
- Automatizar el despliegue continuo desde GitLab CI a Kubernetes (job `deploy`)
- Implementar un flujo **GitOps** con Flux, Helm y Kustomize
- Instalar y configurar el agente de GitLab para Kubernetes (Helm)
- Ampliar permisos RBAC para la gestión de secretos desde el pipeline
- Solucionar errores de conectividad, autenticación, validación OpenAPI y conflictos de configuración
- Limpiar y homogeneizar el pipeline (imagen `alpine/k8s:1.31.0`, eliminación de diagnósticos)

**Semana 10** *(completada)*
- **Migrar el despliegue a un clúster k3s en máquina virtual local** (sustituye a AKS/GKE/EKS)
  - Crear VM con Ubuntu Server 22.04 en VirtualBox
  - Instalar k3s y configurar el clúster
  - Copiar el `kubeconfig` a la máquina local
  - Instalar NGINX Ingress Controller
  - Aplicar los manifiestos con `kustomize build k8s/ | kubectl apply -f -`
  - Probar el despliegue automático desde GitLab CI/CD contra el nuevo clúster
  - Ajustar manifiestos para k3s (si es necesario)
- **Pruebas de rendimiento**: ejecutar k6 contra la API en el clúster k3s
  - Crear scripts de smoke, load, stress, spike y soak
  - Generar informes en Markdown, CSV y HTML
  - Documentar el proceso en `docs/apuntes/guia-k6.md`

**Semana 11** *(completada)*
- **Instalación y configuración de SonarQube/SonarCloud** para análisis estático de código
  - Ejecutar análisis y corregir 8 issues críticos (I159‑I166)
  - Documentar el proceso en `docs/apuntes/guia-sonarqube.md`
- **Refactorización de tests del backend** (I158): extraer configuraciones comunes, unificar nomenclatura
- **Creación de guía de instalación de k3s** (I159): `docs/apuntes/guia-k3s.md`
- **Exportar imagen de la máquina virtual** (I173): VM exportada como `.ova`
- **Configurar servidor de caché local para el runner** (I173): MinIO S3-compatible
  - Desplegar MinIO con Docker, crear bucket, generar Access Key
  - Configurar GitLab Runner para usar caché S3
  - Documentar el proceso en `docs/apuntes/guia-minio-cache.md`

**Semana 12** *(completada)*
- **Mejoras visuales y funcionales**:
  - Implementar **drag & drop** con Angular CDK (movimiento de tareas entre columnas)
  - Añadir **barra de búsqueda** en el navbar (interfaz preparada)
  - Instalar **Bootstrap Icons** e integrarlos en la aplicación
  - **Refactorizar** la lógica de movimiento a un servicio dedicado (`TaskMovementService`)
  - Personalizar variables Sass para colores, tipografía y espaciado (base para futuras mejoras)
- **Seguridad y dependencias**:
  - Corregir 8 vulnerabilidades en `@hono/node-server` y `brace-expansion` usando `overrides` en `package.json`
  - Actualizar `@angular/cli` a v22 y `@analogjs/vite-plugin-angular` a v2.6.4
- **Pipeline y CI/CD**:
  - Añadir `allow_failure: true` en `frontend:test` para no bloquear el despliegue
  - Fijar imagen de Node.js a `node:22-alpine` en los jobs del frontend
- **Actualización de documentación**:
  - README.md actualizado con nuevas secciones y badges
  - PBS y Documento de Diseño actualizados
  - Issue Register, Lessons Log y Quality Register al día

---

### Fase 4 – Mejoras visuales avanzadas, E2E, caching y documentación (Semanas 13‑16) 🔄

**Semana 13** *(planificada)* – **Identidad visual y navegación**
- Personalización avanzada de colores y tipografía (variables Sass)
- Implementar **Offcanvas** (sidebar) para navegación móvil
- Implementar **modo oscuro** con toggle y persistencia en `localStorage`
- Mejorar tarjetas de tareas con variantes, badges de estado y iconos
- Refinar espaciado, bordes y sombras globales

**Semana 14** *(planificada)* – **Componentes y experiencia de usuario**
- Formularios con validación visual (`is-valid`/`is-invalid`)
- **Toast notifications** para feedback de acciones (crear, editar, eliminar)
- Tooltips, popovers y spinners de carga
- Filtros por estado en el tablero (botones de filtro)
- Mejoras de accesibilidad (contraste WCAG AA, ARIA, navegación por teclado)

**Semana 15** *(planificada)* – **Pulido final, dashboards y responsive**
- Responsive completo (móvil, tablet, escritorio)
- Widgets de estadísticas (total tareas, por estado)
- Gráfico sencillo (Chart.js o ApexCharts) con tareas por estado
- Empty states (cuando no hay tareas)
- Consistencia de iconografía y branding (favicon)

**Semana 16** *(planificada)* – **Pruebas E2E, ETags y cierre de Fase 4**
- Implementar **caching con ETags** en Spring Boot (`ShallowEtagHeaderFilter`)
- Configurar **Playwright** para pruebas E2E
  - Escribir tests que cubran el flujo completo (crear, arrastrar, editar, eliminar)
  - Integrar en el pipeline de GitLab CI
- **End Stage Report de la Fase 4**
- Actualizar documentación técnica y PRINCE2

---

### Fase 5 – Extensiones, consolidación y cierre (Semanas 17‑20) ⏳

**Semana 17** *(planificada)*
- Refinamiento de la aplicación (pulido de UI, manejo de errores)
- Grabación de demo (3‑5 min)
- **Pruebas de regresión visual** (si aplica)
- Asegurar cobertura >80% global

**Semana 18** *(planificada)*
- **Funcionalidades extra** (opcional):
  - Etiquetas de colores para tareas
  - Fechas de vencimiento
  - Notificaciones toast avanzadas
  - Confirmaciones de eliminación
- **Pruebas unitarias y E2E** de las nuevas funcionalidades

**Semana 19** *(planificada)*
- Documentación técnica completa (`ARCHITECTURE.md`, `DESIGN.md` actualizado, README refinado)
- **Documentación de la API con OpenAPI / Swagger**
- Revisar y actualizar todos los documentos PRINCE2
- **Badges de calidad** (Lighthouse, cobertura) en el README

**Semana 20** *(planificada)*
- Cierre formal del proyecto (Project Closure Notification)
- Publicar repositorio como portafolio
- **End Project Report**
- Celebración y retrospectiva

---

## 🔧 Peticiones de cambio relevantes (estado actual)

| ID | Descripción | Estado |
|----|-------------|--------|
| **I14** | Normalizar estados en tabla independiente | Pendiente |
| **I20** | Pipeline mirror en GitHub Actions | Pendiente |
| **I44** | Mejoras visuales con Bootstrap y nuevas funcionalidades | En curso (Semana 13‑15) |
| **I133** | Sustituir migración a cloud por clúster k3s en VM local | Resuelto |
| **I157** | Instalar y configurar SonarQube/SonarCloud | Resuelto |
| **I158** | Refactorizar tests del backend | Resuelto |
| **I159** | Crear guía de instalación de k3s | Resuelto |
| **I173** | Exportar imagen de la máquina virtual | Resuelto |
| **I173** | Configurar servidor de caché local para el runner (MinIO) | Resuelto |
| **I179‑I185** | Corrección de vulnerabilidades, actualización de dependencias, mejoras visuales | Resuelto |

---

## 📊 Resumen de hitos completados

| Hito | Fecha |
|------|-------|
| Fase 1 completada | 13/06/2026 |
| Fase 2 completada | 03/07/2026 |
| Fase 3 completada | 24/07/2026 |
| SonarQube configurado | 22/07/2026 |
| k6 integrado y documentado | 22/07/2026 |
| k3s instalado y documentado | 23/07/2026 |
| MinIO para caché configurado | 23/07/2026 |
| Drag & drop implementado | 24/07/2026 |
| Barra de búsqueda añadida | 24/07/2026 |
| Bootstrap Icons integrados | 24/07/2026 |
| Vulnerabilidades corregidas | 24/07/2026 |
| Angular CLI actualizado a v22 | 24/07/2026 |

---

*Este plan se actualiza continuamente según el avance real del proyecto.*
