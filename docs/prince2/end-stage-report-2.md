# End Stage Report – Fase 2: Docker, arquitectura hexagonal, Testcontainers y CI/CD con GitLab

Informe de cierre de la segunda fase del proyecto TaskBoard, que abarca las semanas 5 a 8.

## 1. Resumen de la fase

La Fase 2 se centró en contenerizar la aplicación, consolidar la arquitectura hexagonal en el backend, implementar pruebas de integración con Testcontainers, configurar un pipeline de CI/CD completo en GitLab (y un mirror en GitHub Actions), desplegar la aplicación en un clúster local de Kubernetes (Minikube) y establecer las bases para la cobertura de código y las pruebas unitarias en frontend y backend.

## 2. Comparación con el plan inicial

| Concepto | Planificado | Realizado | Estado |
|----------|-------------|-----------|--------|
| Dockerizar el frontend (Angular) | Semana 5 | Completado (Dockerfile multi‑etapa con Nginx) | ✅ |
| Dockerizar el backend (Spring Boot) | Semana 5 | Completado (Dockerfile multi‑etapa) | ✅ |
| Docker Compose con tres servicios | Semana 5 | Completado (frontend, backend, PostgreSQL + red interna) | ✅ |
| Publicar imágenes en GitLab Container Registry | Semana 7 | Completado (job `docker` en pipeline) | ✅ |
| Arquitectura hexagonal en backend | Semana 6 | Completado (domain, application, infrastructure) | ✅ |
| Aplicación exhaustiva de principios SOLID | Semana 6 | Completado (tokens, interfaces, DIP) | ✅ |
| Pruebas unitarias backend (JUnit + Mockito) | Semana 5‑6 | Completado (TaskServiceImplTest, TaskControllerTest, TaskRestMapperTest) | ✅ |
| Pruebas unitarias frontend (Vitest) | Semana 6 | Completado (TasksServices, TaskManagementService, RequestTaskDataModalService, CreateTask, Board) | ✅ |
| Testcontainers para integración con PostgreSQL | Semana 7 | Completado (TaskRepositoryTest) | ✅ |
| Pipeline CI/CD en GitLab con Testcontainers y cobertura | Semana 7‑8 | Completado (build, test, docker) | ✅ |
| Despliegue en Kubernetes (Minikube) | Semana 8 | Completado (manifiestos YAML, Ingress, StatefulSet) | ✅ |
| Cobertura de código (JaCoCo + Vitest) | Semana 7 | Completado | ✅ |
| End Stage Report Fase 2 | Semana 8 | Completado (este documento) | ✅ |

**Grado de cumplimiento:** 100% de los objetivos planificados para la Fase 2.

## 3. Productos entregados

Se han completado todos los productos planificados para esta fase:

- **Dockerfile del backend** (multi‑etapa, Maven → JRE, usuario no privilegiado `spring`).
- **Dockerfile del frontend** (multi‑etapa, Node → Nginx, proxy inverso).
- **Archivo `compose.yaml`** con tres servicios (backend, frontend, PostgreSQL) y red interna `taskboard-net`.
- **Imágenes Docker publicadas** en GitLab Container Registry bajo sub‑rutas del proyecto.
- **Arquitectura hexagonal** implementada (capas `domain`, `application`, `infrastructure`).
- **Principios SOLID** aplicados (tokens `TASK_API` y `REQUEST_TASK_DATA`, DIP en controlador).
- **Tests unitarios backend**: `TaskServiceImplTest` (12 tests), `TaskControllerTest` (10 tests), `TaskRestMapperTest`.
- **Tests unitarios frontend**: `TasksServices`, `TaskManagementService`, `RequestTaskDataModalService`, `CreateTask`, `Board`.
- **Testcontainers**: pruebas de integración con PostgreSQL real (`TaskRepositoryTest`).
- **Pipeline GitLab CI** con stages `build`, `test` (unitarios + integración) y `docker`.
- **Pipeline mirror en GitHub Actions** con servicio PostgreSQL, secretos y smoke test.
- **Cobertura de código**: JaCoCo en backend y Vitest en frontend (umbral 80%).
- **Manifiestos Kubernetes**: Deployments, Services, StatefulSet, Ingress, PVC, Secrets, ConfigMaps.
- **Aplicación desplegada** en Minikube con probes y balanceo.
- **Guías de referencia**: guía de testing (Angular + Spring Boot), guía de Testcontainers, guía de GitLab Runner.

## 4. Estado del Business Case

El proyecto sigue siendo viable. Los beneficios esperados (aprendizaje técnico, portafolio profesional, dominio de PRINCE2) continúan materializándose según lo previsto. La incorporación de Kubernetes, Testcontainers y cobertura de código ha enriquecido el perfil profesional más allá de lo inicialmente planificado. No se han identificado desviaciones que comprometan la continuidad.

**Recomendación:** Continuar a la Fase 3 (Kubernetes avanzado, GitOps, contract testing y pruebas de rendimiento).

## 5. Riesgos y problemas

| ID | Riesgo/Problema | Estado | Acción |
|----|-----------------|--------|--------|
| R06 | Complejidad de la arquitectura hexagonal | Controlado | Implementada incrementalmente, sin sobre‑diseñar |
| R07 | Fallos de conexión entre contenedores en Docker Compose | Resuelto | Red interna explícita (`taskboard-net`) |
| R08 | Testcontainers en runner de GitLab CI | Resuelto | Docker-in-Docker con variables de entorno adecuadas |
| R09 | Minikube no arranque por falta de recursos | Resuelto | Ajustados los límites de CPU/memoria de los pods |
| R10 | Problemas de autenticación en GitLab Container Registry | Resuelto | Uso de sub‑rutas (`$CI_REGISTRY_IMAGE/backend`) |
| R11 | Runners de GitLab no disponibles | Resuelto | Instalado y configurado runner local |
| I14 | Normalizar estados en tabla independiente | Pendiente | Mejora opcional, pospuesta a Fase 3 |
| I44 | Mejoras visuales con Bootstrap y nuevas funcionalidades | Pendiente | Planificado para Semana 11 |

**Issues resueltos en esta fase (I27–I80):** 54 issues, entre los que destacan:

- **I27**: Red explícita en Docker Compose para resolver nombres entre servicios.
- **I28**: Conflicto de versiones de PostgreSQL (`latest` → `16`).
- **I29‑I32**: Jobs de CI/CD no se ejecutaban, `bash`/`curl` no encontrados, servidor HTTP bloqueaba el script.
- **I33**: Error `denied` al hacer push de imágenes (sub‑rutas en el registry).
- **I34‑I39**: Errores de compilación y ejecución en tests unitarios (parámetros, tipos, `findAll` vs `save`).
- **I40**: Integración de `mvn test` en el pipeline de GitLab CI.
- **I42‑I45**: Jobs no se ejecutaban, tests de `delete` y `findAll` fallaban.
- **I46‑I56**: Errores de compatibilidad y tipado en tests de Angular con Vitest.
- **I57‑I62**: Creación de guías de testing, Testcontainers, GitLab Runner y cobertura de código.
- **I63‑I70**: Errores en Kubernetes (etiquetas, `proxy_pass`, `ServletWebServerFactory`, OOMKilled, Ingress, ReplicaSets).
- **I71‑I75**: Advertencias de SonarQube (nulos, recursos, anotaciones) y convenciones de nombres.
- **I76‑I80**: Errores de Ingress, proxy de Nginx, validación de `status` en PostgreSQL.

## 6. Lecciones aprendidas

Se han registrado **54 lecciones** en el Lessons Log durante esta fase (L27–L80). Las más relevantes:

- **L27** **Error** – *Angular 17+ genera la salida compilada en una subcarpeta `browser`*.
- **L28** **Mejora** – *Configurar CORS para aceptar orígenes sin puerto en entornos Docker*.
- **L29** **Error** – *Activar perfiles de Spring Boot mediante variables de entorno en lugar de parámetros Maven*.
- **L30** **Error** – *Usar redes explícitas en Docker Compose evita problemas de resolución de nombres*.
- **L31** **Error** – *Fijar la versión de las imágenes Docker evita conflictos por cambios mayores*.
- **L32** **Éxito** – *Dockerizar una aplicación Angular con un Dockerfile multi‑etapa (Node + Nginx)*.
- **L33** **Éxito** – *Diseñar un archivo docker‑compose con tres servicios*.
- **L34** **Mejora** – *Los jobs con `rules:changes` deben incluir el archivo del pipeline*.
- **L35** **Error** – *Las imágenes Alpine no incluyen `bash` ni `curl` por defecto*.
- **L36** **Error** – *Lanzar procesos en segundo plano con `&` dentro de un job de CI/CD*.
- **L37** **Éxito** – *Reutilizar artefactos entre jobs con `needs:` acelera el pipeline*.
- **L38** **Error** – *Etiquetar imágenes Docker en GitLab Container Registry con sub‑rutas*.
- **L39** **Éxito** – *Autenticarse en el Container Registry de GitLab desde el pipeline*.
- **L40** **Éxito** – *Construir, etiquetar y subir imágenes Docker en GitLab CI/CD*.
- **L41** **Éxito** – *Escribir pruebas unitarias con JUnit 5 y Mockito*.
- **L42** **Éxito** – *Configurar mocks con Mockito: `@Mock`, `@InjectMocks`, `when` y `verify`*.
- **L43** **Mejora** – *Asignar manualmente IDs a las entidades simuladas en pruebas unitarias*.
- **L44** **Éxito** – *Integrar la ejecución de pruebas unitarias (`mvn test`) en el pipeline*.
- **L45** **Éxito** – *Implementar arquitectura hexagonal en Spring Boot*.
- **L46** **Error** – *Corregir reglas `rules:changes` en GitLab CI*.
- **L47** **Mejora** – *Implementar un `@ExceptionHandler(Exception.class)` global*.
- **L48** **Éxito** – *Usar `@ParameterizedTest` con `@MethodSource`*.
- **L49** **Éxito** – *Usar `verify(..., never())` y `verify(..., times(n))`*.
- **L50** **Éxito** – *Realizar tests unitarios en Angular con Vitest*.
- **L51** **Éxito** – *Crear mocks manuales para servicios inyectados con tokens personalizados*.
- **L52** **Éxito** – *Simular `NgbModal` y `NgbModalRef` con `Subject`*.
- **L53** **Mejora** – *Usar `NO_ERRORS_SCHEMA` en tests de componentes*.
- **L54** **Éxito** – *Proveer stubs para dependencias externas como `NgbActiveModal`*.
- **L55** **Error** – *Devolver Observables válidos desde mocks de servicios*.
- **L56** **Error** – *Espiar métodos correctamente con Vitest*.
- **L57** **Mejora** – *Mockear una señal de Angular para tests de componentes*.
- **L58** **Error** – *Resolver errores de tipado con `as any` en mocks complejos*.
- **L59** **Éxito** – *Migrar de Karma/Jasmine a Vitest*.
- **L60** **Mejora** – *Simplificar el pipeline de CI para Angular con Vitest*.
- **L61** **Éxito** – *Configurar Testcontainers para pruebas de integración con PostgreSQL real*.
- **L62** **Éxito** – *Crear una guía de referencia de pruebas unitarias*.
- **L63** **Éxito** – *Integrar Testcontainers en el pipeline de GitLab CI con Docker-in-Docker*.
- **L64** **Error** – *Solucionar el error `Schema validation: missing table [task]`*.
- **L65** **Mejora** – *Aislar las pruebas de integración con `@Transactional`*.
- **L66** **Éxito** – *Instalar y configurar GitLab Runners locales*.
- **L67** **Éxito** – *Integrar y configurar JaCoCo para medir la cobertura*.
- **L68** **Éxito** – *Escribir pruebas unitarias para un mapper de MapStruct*.
- **L69** **Mejora** – *Configurar umbrales de cobertura en Vitest*.
- **L70** **Mejora** – *Mejorar pruebas de componentes Angular que usan señales*.
- **L71** **Éxito** – *Aprender a crear y aplicar manifiestos de Kubernetes*.
- **L72** **Mejora** – *Configurar liveness y readiness probes*.
- **L73** **Error** – *Solucionar el error `no ServletWebServerFactory bean`*.
- **L74** **Error** – *Aumentar los límites de memoria en Kubernetes para evitar OOMKilled*.
- **L75** **Éxito** – *Usar un ConfigMap para la configuración de Nginx*.
- **L76** **Mejora** – *Evitar la acumulación de ReplicaSets obsoletos*.
- **L77** **Mejora** – *Utilizar un StatefulSet para bases de datos*.
- **L78** **Mejora** – *Resolver advertencias de SonarQube*.
- **L79** **Mejora** – *Actualizar dependencias de forma controlada*.
- **L80** **Mejora** – *Asegurar los pods de Kubernetes desactivando el montaje automático de tokens*.

El detalle completo está en `lessons-log.md`.

## 7. Plan para la siguiente fase

Se ha elaborado el plan para la **Fase 3** (semanas 9‑12), cuyos objetivos principales son:

- Migrar a un clúster k3s en máquina virtual local (en lugar de cloud, por coste y control).
- Implementar GitOps con Flux para despliegue continuo.
- Configurar Flux Image Automation para actualización automática de imágenes.
- Implementar contract testing con Pact y PactFlow.
- Migrar las pruebas E2E de Cypress a Playwright.
- Mejorar la interfaz con Bootstrap avanzado (drag & drop, búsqueda, filtros).
- Implementar modo oscuro con persistencia y detección del sistema.
- Mejorar la accesibilidad (WCAG) en toda la aplicación.
- Configurar pruebas de rendimiento con k6.
- Implementar ETags con `@Version` para control de concurrencia optimista.

## 8. Aprobación del cierre de fase

| Rol | Firma | Fecha |
|-----|-------|-------|
| Executive / Project Manager | Lira Acedo Gijón | 03/07/2026 |

---

*Este informe se archiva en `docs/prince2/end-stage-report-2.md` y sirve como entrada para la auditoría final del proyecto.*