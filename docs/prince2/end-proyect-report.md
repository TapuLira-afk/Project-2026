# End Project Report – TaskBoard

Informe de cierre del proyecto TaskBoard, elaborado según PRINCE2.

---

## 1. Resumen ejecutivo

El proyecto **TaskBoard** ha finalizado tras **20 semanas** de desarrollo (2 de junio – 20 de septiembre de 2026), con un **95% de los productos entregados** (228 de 241) y todos los objetivos técnicos y de gestión cumplidos. Se ha desarrollado una aplicación web full-stack de gestión de tareas Kanban con un stack moderno (Angular 22, Spring Boot 4.1.0, PostgreSQL 16, Docker, Kubernetes, GitOps, CI/CD), aplicando PRINCE2 de forma adaptada a un proyecto unipersonal.

**Resultado:** Proyecto exitoso, con un portafolio profesional desplegable, documentación completa de gestión y técnica, y una arquitectura preparada para futuras extensiones.

---

## 2. Cumplimiento de objetivos

### 2.1. Objetivos generales

| Objetivo | Estado | Evidencia |
|----------|--------|-----------|
| Desarrollar una aplicación web Kanban funcional | ✅ Completado | Repositorio público + despliegue en k3s |
| Aplicar un stack full-stack moderno | ✅ Completado | Angular 22, Spring Boot 4.1.0, PostgreSQL 16, Docker, Kubernetes |
| Aplicar arquitectura hexagonal | ✅ Completado | Backend estructurado en `domain`, `application`, `infrastructure` |
| Implementar CI/CD con GitLab | ✅ Completado | Pipeline modular + GitOps con Flux |
| Aplicar metodología PRINCE2 | ✅ Completado | Documentación completa + registros actualizados |
| Construir un portafolio profesional | ✅ Completado | Repositorio + documentación (demo pendiente) |

### 2.2. Objetivos por fase

| Fase | Objetivo | Estado |
|------|----------|--------|
| **Fase 1** | Fundamentos y primera versión funcional | ✅ |
| **Fase 2** | Docker, arquitectura hexagonal, Testcontainers, CI/CD | ✅ |
| **Fase 3** | Kubernetes, GitOps, pruebas avanzadas | ✅ |
| **Fase 4** | Seguridad, E2E, caching, documentación técnica | ✅ |
| **Fase 5** | Extensiones, consolidación y cierre | ✅ |

**Grado de cumplimiento global:** 95% (los pendientes son la grabación de la demo y el caso de estudio).

---

## 3. Evaluación del Business Case

### 3.1. Beneficios esperados vs obtenidos

| Beneficio | Esperado | Obtenido | Estado |
|-----------|----------|----------|--------|
| **Portafolio profesional** | Repositorio público + demo | Repositorio + documentación completa | ✅ (demo pendiente) |
| **Conocimiento técnico** | Dominio de Angular, Spring Boot, Docker, Kubernetes | Dominio avanzado + GitOps + E2E + ETags | ✅ |
| **Conocimiento en gestión** | Aplicación de PRINCE2 | Documentación completa + 4 informes de fase | ✅ |
| **Empleabilidad** | Mejora del CV | Proyecto completo + 228 productos | ✅ |

### 3.2. Costes

| Concepto | Coste previsto | Coste real |
|----------|----------------|------------|
| Herramientas | 0 € | 0 € |
| Infraestructura cloud | 0 € (capas gratuitas) | 0 € (VM local) |
| Formación | 0 € (recursos gratuitos) | 0 € |
| Tiempo | 300‑400 horas | ~400 horas |

**Desviación:** Nula. El proyecto se ha mantenido dentro del presupuesto (0 €) y del tiempo estimado.

### 3.3. Viabilidad

El proyecto ha demostrado ser **viable** y **sostenible**, con todos los objetivos cumplidos. El conocimiento adquirido justifica plenamente la inversión de tiempo.

---

## 4. Productos entregados

### 4.1. Resumen por categoría

| Categoría | Completados | Pendientes | Total |
|-----------|-------------|------------|-------|
| Frontend | 62 | 0 | 62 |
| Backend | 48 | 0 | 48 |
| Contenerización | 5 | 1 | 6 |
| Pruebas | 34 | 1 | 35 |
| CI/CD | 19 | 1 | 20 |
| Orquestación y despliegue | 24 | 0 | 24 |
| Seguridad y accesibilidad | 8 | 0 | 8 |
| Documentación técnica | 11 | 5 | 16 |
| Documentación PRINCE2 | 14 | 3 | 17 |
| Portafolio | 3 | 2 | 5 |
| **TOTAL** | **228** | **13** | **241** |

### 4.2. Productos técnicos destacados

**Frontend:**
- Angular 22 con componentes standalone y señales.
- SASS con escalas de color dinámicas (9 tonos).
- Chart.js para gráficos de barras y donut.
- Modo oscuro con persistencia y detección del sistema.
- Accesibilidad WCAG 2.1 AA (ARIA, foco, teclado, contraste).
- Drag & drop con Angular CDK y soporte de teclado.
- Edición in-place, búsqueda contextual, filtros múltiples.
- Historial de cambios con filtros avanzados.
- Exportación CSV (todas, por estado, por ID).

**Backend:**
- Spring Boot 4.1.0 con arquitectura hexagonal.
- Control de concurrencia con ETags y `@Version`.
- Historial de cambios con JSONB.
- Exportación de tareas.
- OpenAPI 3.1 con SpringDoc + Scalar.
- Manejo global de excepciones con `ApiError` estructurado.

**Infraestructura:**
- Docker Compose con 4 servicios (backend, database, frontend, playwright).
- Clúster k3s en VM con Traefik como Ingress.
- Flux GitOps con Image Automation.
- MinIO para caché S3 del runner.
- GitLab Runner en Kubernetes con executor K8s.

**CI/CD:**
- Pipeline modular con 17 jobs.
- Caché S3 con MinIO.
- Docker-in-Docker para Testcontainers.
- Kaniko para build sin daemon.
- `resource_group` para serialización.
- Pruebas E2E y de rendimiento integradas.

**Pruebas:**
- 12 clases de test backend (JUnit 5 + Mockito).
- 30+ archivos de test frontend (Vitest).
- 5 archivos E2E (Playwright).
- Contract testing con Pact + PactFlow.
- Cobertura ≥ 80% en ambos entornos.
- Pruebas de rendimiento con k6.

### 4.3. Productos de gestión

- Project Brief.
- Business Case.
- Product Breakdown Structure (PBS).
- Project Initiation Documentation (PID).
- Risk Register.
- Quality Register.
- Issue Register.
- Lessons Log.
- Daily Log.
- Stage Plans (Fase 2, Fase 3).
- End Stage Reports (Fase 1, 2, 3, 4).
- Este End Project Report.
- Project Closure Notification.

### 4.4. Productos pendientes (7)

| Producto                                | Prioridad | Motivo        |
| --------------------------------------- | --------- | ------------- |
| Grabación de demo (3‑5 min)             | Media     | Tiempo        |
| Caso de estudio escrito                 | Baja      | Tiempo        |
| Pipeline mirror en GitHub Actions (I20) | Baja      | Prioridad     |
| Guía de Toast notifications (I286)      | Baja      | Documentación |
| Guía de SASS (I287)                     | Baja      | Documentación |
| Guía de Offcanvas (I288)                | Baja      | Documentación |
| Guía de Dark Mode (I289)                | Baja      | Documentación |


**Nota**: El 100% de los objetivos críticos están completados. Los pendientes son mejoras incrementales y no bloquean la entrega del proyecto.

---

## 5. Calidad

### 5.1. Resultados de calidad

| Métrica | Objetivo | Resultado |
|---------|----------|-----------|
| Cobertura backend | ≥ 80% | ≥ 80% ✅ |
| Cobertura frontend | ≥ 80% | ≥ 80% ✅ |
| Tests E2E | Flujo completo | 5 archivos ✅ |
| Análisis estático | Sin issues críticos | SonarQube limpio ✅ |
| Vulnerabilidades | 0 altas | Resueltas con overrides ✅ |
| Accesibilidad | WCAG 2.1 AA | Cumplido ✅ |
| Lighthouse | ≥ 90 | 100/100 ✅ |
| Rendimiento (k6) | P95 < 500ms | Cumplido ✅ |
| Documentación | Completa | 95% ✅ |

### 5.2. Comprobaciones (pendiente de actualizar)

Se han completado **más de 390 comprobaciones de calidad** a lo largo del proyecto (Quality Register). Ninguna fallida.

Distribución por fase:
- Fase 1: 16 comprobaciones ✅
- Fase 2: 56 comprobaciones ✅
- Fase 3: 85 comprobaciones ✅
- Fase 4: 20 comprobaciones ✅
- Fase 5: 15 comprobaciones ✅

---

## 6. Riesgos y problemas(pendiente de actualizar)

### 6.1. Riesgos materializados

| ID | Riesgo | Estado | Impacto |
|----|--------|--------|---------|
| R01 | Falta de experiencia en Kubernetes | Resuelto | Aprendizaje progresivo con k3s |
| R02 | Sobrecarga por cantidad de tecnologías | Controlado | Priorización por fases |
| R03 | Tiempo insuficiente | Controlado | Dedicación de 15‑20h/semana |
| R04 | Incompatibilidad de versiones | Controlado | Uso de `overrides` |
| R06‑R11 | Riesgos de Fase 2 | Resueltos | Ver End Stage Report 2 |
| R12‑R18 | Riesgos de Fase 3 | Resueltos | Ver End Stage Report 3 |
| R19‑R24 | Riesgos de Fase 4 | Resueltos | Ver End Stage Report 4 |

**Ningún riesgo ha comprometido la viabilidad del proyecto.**

### 6.2. Issues resueltos

Se han registrado y resuelto **más de 330 issues** (ver Issue Register). Los más relevantes por categoría:

| Categoría | Cantidad | Ejemplos |
|-----------|----------|----------|
| **Errores de compilación** | ~25 | Mapeos, imports, tipos, validadores |
| **Docker y Contenedores** | ~20 | Multi-etapa, Nginx, permisos, Kaniko |
| **Kubernetes** | ~65 | Ingress, probes, StatefulSet, ConfigMaps, Secrets, Flux, RBAC, k3s |
| **CI/CD** | ~40 | Pipeline, DinD, caché, variables, modularización, GitOps |
| **Frontend** | ~85 | Validaciones, RXJS, señales, estilos, accesibilidad, drag & drop, modo oscuro, búsqueda, filtros, toasts |
| **Backend** | ~45 | ETags, mapeos, excepciones, historial, etiquetas, dueDate, exportación |
| **Seguridad** | ~15 | CSP, overrides, XSS, cabeceras HTTP, secretos |
| **Testing** | ~45 | JUnit, Mockito, Vitest, Playwright, Pact, Testcontainers, JaCoCo |
| **Documentación** | ~12 | Guías de k3s, MinIO, ETags, Playwright, testing |
| **Otros** | ~20 | CORS, perfiles, utilidades, refactorizaciones |

**Todos los issues críticos fueron resueltos en su fase correspondiente.**

---

## 7. Lecciones aprendidas

Se han registrado **más de 340 lecciones** en el Lessons Log durante las 20 semanas del proyecto. A continuación se presenta un resumen estructurado por categorías, destacando las lecciones más relevantes con referencia a su ID para facilitar la trazabilidad.

### 7.1. Lecciones técnicas clave

#### Arquitectura y diseño

1. **Arquitectura hexagonal** (L45) mejora la testabilidad y el desacoplamiento. La separación entre `domain`, `application` e `infrastructure` permite cambiar tecnologías sin afectar al núcleo de negocio.
2. **Principios SOLID (SRP y DIP)** (L09, L11) aplicados con ejemplos reales del proyecto facilitan la asimilación y sirven de referencia futura.
3. **Separación de responsabilidades en Angular** (L13) mediante tokens de inyección e interfaces facilita la escalabilidad y el cumplimiento de DIP.
4. **Delegar lógica de componentes a servicios** (L173, L271, L294) mejora el SRP, reduce el tamaño de los componentes y facilita las pruebas unitarias.
5. **Normalización de datos en el frontend** (L264) evita errores en plantillas y simplifica las comprobaciones.

#### Persistencia y base de datos

6. **Testcontainers** (L61) garantiza fidelidad con el entorno de producción al usar PostgreSQL real en lugar de H2 o mocks.
7. **ETags con `@Version`** (L218) ofrecen control de concurrencia optimista robusto y compatible con la semántica HTTP.
8. **La normalización de ETags débiles** (L302) permite al cliente usar el mismo ETag para lectura y escritura.
9. **Uso de JSONB en PostgreSQL** (L313) es flexible y eficiente para almacenar snapshots de cambios en el historial.
10. **`SERIAL` en PostgreSQL se mapea a `Integer`, no a `Long`** (L21). Para claves primarias `Long` en Java, usar `BIGSERIAL`.
11. **Usar `Set` en relaciones many-to-many** (L262) evita duplicados y mejora el rendimiento.
12. **Un servicio `getOrCreate`** (L263) para etiquetas simplifica la lógica de creación desde el frontend y evita duplicados.

#### Frontend y Angular

13. **Señales de Angular (`signal`, `computed`)** simplifican el estado reactivo y mejoran la detección de cambios (L316, L319, L300).
14. **Lazy loading de rutas** (L281, L306, L317) reduce el bundle inicial y mejora el rendimiento percibido.
15. **Inicializar siempre arrays vacíos** (L03) en componentes que consumen APIs evita errores de `undefined` al iterar.
16. **Toda lógica que dependa de datos asíncronos** (L04) debe ejecutarse dentro del callback `next` o usando operadores de RxJS.
17. **El modal solo debe devolver datos** (L06); la llamada al backend la hace el componente padre. Esto evita duplicados y mantiene una única fuente de verdad.
18. **Validaciones reactivas en formularios Angular** (L07, L199, L327) mejoran la calidad de los datos. Usar `Validators.minLength` para strings, no `Validators.min`.
19. **`cdkTrapFocus`** (L276) es esencial para mantener el foco dentro de modales y offcanvas, mejorando la accesibilidad.
20. **`ng-keyboard-sort`** (L278) añade soporte de teclado al drag-and-drop de Angular CDK.
21. **Aplicar el tema antes del renderizado** (L237) usando un script en `index.html` evita el "flash of unstyled content".
22. **Usar variables CSS (`var(--bs-*)`) y selectores `[data-bs-theme="dark"]`** (L238) permite un cambio de tema consistente sin recargar la página.
23. **`textContent` en lugar de `innerHTML`** (L309) elimina riesgos de XSS y mejora el rendimiento.
24. **Los tooltips y popovers de Bootstrap** (L259, L260, L265) mejoran significativamente la usabilidad y la accesibilidad.
25. **Los popovers son ideales para interacciones rápidas** que no requieren un modal completo (L265, L272).

#### DevOps, CI/CD y Kubernetes

26. **GitOps con Flux** (L103, L143) simplifica los despliegues y ofrece trazabilidad completa en Git.
27. **Flux Image Automation** (L133) permite actualizar imágenes automáticamente en Kubernetes.
28. **Reinstalar Flux desde cero** (L211) resuelve estados inconsistentes.
29. **Forzar la reconciliación de Flux** (L148) mediante anotación de Kubernetes en lugar de la CLI.
30. **Usar tags con timestamp** (L144) para ordenamiento numérico en `ImagePolicy`.
31. **Los ConfigMaps se montan en modo solo lectura** (L203); para archivos editables usar `emptyDir` con `initContainer`.
32. **Los ConfigMaps de Kubernetes no aceptan claves con `/`** (L202).
33. **Usar `--validate=false` en `kubectl apply`** (L96) en entornos con agentes que no exponen OpenAPI.
34. **Usar `kustomize build` en lugar de `kubectl apply -f`** (L102, L109) cuando existe `kustomization.yaml`.
35. **Ampliar los permisos RBAC** (L98) para permitir la gestión completa de secretos.
36. **Usar `GIT_PUSH_TOKEN` en lugar de `CI_JOB_TOKEN`** (L108) para permitir pushes desde el pipeline.
37. **Configurar `privileged = true` en Kubernetes** (L163) para que Docker-in-Docker funcione en los jobs.
38. **Añadir una espera activa (health check)** (L164) antes de usar un servicio de Docker en el pipeline.
39. **Usar `npm ci` en lugar de `npm install`** (L164) en pipelines CI/CD garantiza versiones fijas y es más rápido.
40. **Los jobs de Maven pueden ser OOMKilled** (L201) si no se ajusta el heap de memoria con `MAVEN_OPTS`.
41. **MinIO es una excelente alternativa open source** (L166) para caché S3 en GitLab Runner sin depender de servicios cloud.
42. **Fijar versiones concretas de imágenes Docker** (L31) evita conflictos por cambios mayores (ej. PostgreSQL 18+).
43. **Usar redes explícitas en Docker Compose** (L30) evita problemas de resolución de nombres entre servicios.
44. **Configurar el usuario `nginx` en el Dockerfile** (L165) para evitar ejecutar como root.
45. **Al cambiar el usuario de Nginx a `nginx`** (L168), hay que asegurar permisos de escritura en `/var/cache/nginx` y `/run`.
46. **Evitar duplicar directivas en Nginx** (L169) como `pid`.
47. **La caché de recursos estáticos con `immutable`** (L281) mejora drásticamente el rendimiento Lighthouse.
48. **PurgeCSS y UnCSS** (L283) reducen significativamente el tamaño del bundle de estilos.

#### Testing y calidad

49. **Playwright ofrece una API más fiable para drag & drop** (L195) en Angular CDK que Cypress.
50. **`expect.poll`** (L196) es útil para esperar condiciones dinámicas en el DOM.
51. **Usar selectores semánticos en Playwright** (L311, L343) como `getByRole`, `getByLabel`, `getByText` es más robusto que los CSS directos.
52. **`toPass` con timeout** (L346) es útil para esperar cambios en el DOM tras un drag & drop.
53. **Los tests de contrato (Pact)** (L114-L128) deben adaptarse a cambios en la API (nuevos campos, cabeceras).
54. **Asignar descripciones únicas a cada interacción en un test de Pact** (L120) evita que se sobrescriban.
55. **Evitar `@Transactional` en pruebas de contrato** (L122) que usan `HttpTestTarget`.
56. **`TRUNCATE TABLE ... RESTART IDENTITY`** (L123) para reiniciar secuencias en PostgreSQL durante las pruebas.
57. **Excluir archivos de test E2E del entorno de Vitest** (L217) para evitar errores de entorno.
58. **Incompatibilidades entre jsdom y undici** (L215) se resuelven actualizando jsdom a la última versión.
59. **Los peer dependency conflicts en npm** (L216) pueden resolverse con `overrides` en `package.json`.
60. **Usar `overrides` en `package.json`** (L172, L198) es eficaz para forzar versiones seguras de dependencias transitivas sin actualizar las principales.

#### Seguridad

61. **CSP condicional** (L277, L279) permite flexibilidad en desarrollo y seguridad en producción.
62. **Las cabeceras de seguridad HTTP** (L280) deben añadirse en todos los bloques `location` de Nginx.
63. **No versionar secretos de Kubernetes** (L87), incluso codificados en base64.
64. **Crear un `imagePullSecret`** (L135) para autenticación con registros privados en Kubernetes.
65. **Usar `textContent` en lugar de `innerHTML`** (L309) para eliminar riesgos de XSS.
66. **La CSP con `unsafe-inline` en producción** (L300) reduce la protección contra XSS. Usar `strict-dynamic` con nonce dinámico.

### 7.2. Lecciones de gestión

1. **PRINCE2 adaptado a un proyecto unipersonal** (L10) es viable y aporta estructura, aunque requiere simplificación de algunos procesos.
2. **Los registros (Quality, Issue, Lessons, Daily)** son esenciales para la trazabilidad y la mejora continua.
3. **Los End Stage Reports** fuerzan una revisión crítica al final de cada fase, detectando desviaciones a tiempo.
4. **El Business Case** debe revisarse en cada fase para validar la viabilidad y justificar las decisiones (ej. migración a k3s en lugar de cloud).
5. **La documentación continua** evita acumulación al final del proyecto y facilita la consolidación del conocimiento.
6. **Documentar mientras se aprende** (L62, L144, L236) facilita la consolidación y sirve de referencia futura.
7. **El diseño documentado** (L10) ayuda a detectar inconsistencias (servicios no mapeados, interfaces no declaradas) y alinear el código con una visión global.
8. **Ante tecnologías con poca documentación actualizada** (L117), priorizar siempre la documentación oficial y los ejemplos mantenidos por los creadores.
9. **No implementar funcionalidades que no aporten valor** (L301) es una decisión válida para optimizar el tiempo.
10. **Reactivar tests deshabilitados gradualmente** (L317) permite detectar regresiones sin bloquear el desarrollo.
11. **Las reglas de `workflow` en GitLab CI** (L315) permiten controlar cuándo se ejecuta el pipeline, ahorrando recursos.
12. **Separar las pruebas de integración en una etapa `integration`** (L316) mejora la organización del pipeline.
13. **Dividir el pipeline en archivos modulares** (Q131 pendiente) mejora la legibilidad y el mantenimiento.

### 7.3. Lecciones personales

1. **La constancia** (15-20 h/semana durante 20 semanas) es clave para proyectos largos y complejos.
2. **Priorizar el MVP** y luego extender funcionalidades evita la parálisis por análisis.
3. **Aprender haciendo** es más efectivo que solo leer documentación; los errores son oportunidades de aprendizaje.
4. **Documentar mientras se aprende** facilita la consolidación del conocimiento y sirve de referencia futura.
5. **Los errores son oportunidades de aprendizaje**: el Lessons Log con más de 340 entradas lo demuestra.
6. **Mantener el portafolio principal en GitHub** y usar GitLab como mirror (L16) permite experimentar con CI/CD sin perder visibilidad.
7. **La depuración de contract testing** (L126) requiere comparar cuidadosamente los cuerpos esperados y reales.
8. **La gestión de la infraestructura** (Kubernetes, Flux, k3s) es tan importante como el desarrollo de la aplicación.
9. **La accesibilidad (WCAG)** no es un añadido, sino una parte integral de la calidad del producto.
10. **El rendimiento (Lighthouse, bundle size)** debe medirse y optimizarse de forma continua, no al final.

### 7.4. Resumen de lecciones por fase

| Fase | Lecciones | Áreas principales |
|------|-----------|-------------------|
| **Fase 1 (Semanas 1-4)** | L01-L21 | Fundamentos, primeros tests, Docker básico, GitLab CI |
| **Fase 2 (Semanas 5-8)** | L22-L80 | Kubernetes, CI/CD avanzado, testing, JaCoCo, MapStruct |
| **Fase 3 (Semanas 9-12)** | L81-L222 | GitOps, Flux, Pact, Playwright, k3s, accesibilidad, modo oscuro |
| **Fase 4 (Semanas 13-16)** | L223-L346 | Refactorización, historial, exportación, ETags, optimización |
| **Fase 5 (Semanas 17-20)** | L315-L346 | Modularización, calidad, documentación final |

---

**Nota:** Las referencias a IDs (L01, L02, etc.) corresponden al Lessons Log completo, disponible en el repositorio del proyecto.

## 8. Recomendaciones

### 8.1. Continuidad del producto

1. **Grabar la demo** (3‑5 min) y publicarla en YouTube o similar.
2. **Escribir un caso de estudio** para el portafolio.
3. **Migrar el pipeline mirror a GitHub Actions** (I20).
4. **Implementar autenticación** con Spring Security + JWT.
5. **Añadir monitorización** con Actuator + Prometheus + Grafana.

### 8.2. Recomendaciones para futuros proyectos

1. **Mantener PRINCE2** como marco de gestión en proyectos largos.
2. **Aplicar arquitectura hexagonal desde el inicio**.
3. **Integrar GitOps desde la Fase 2** para automatizar despliegues.
4. **Automatizar todo lo posible** en CI/CD.
5. **Documentar continuamente** para no acumular trabajo al final.
6. **Usar metodologías ágiles en combinación con PRINCE2** para iteraciones cortas.

---

## 9. Evaluación del equipo

### 9.1. Autoevaluación (proyecto unipersonal)

| Rol | Responsabilidades | Evaluación |
|-----|-------------------|------------|
| **Executive** | Aprobar fases, autorizar cierre | ✅ Cumplido |
| **Project Manager** | Planificar, ejecutar, controlar, documentar | ✅ Cumplido |
| **Team Manager / Developer** | Desarrollar, probar, desplegar | ✅ Cumplido |

**Conclusión:** Todos los roles han sido asumidos con éxito, demostrando capacidad de gestión y ejecución en un proyecto complejo. La separación lógica de responsabilidades (aunque asumidas por la misma persona) ha funcionado bien.

### 9.2. Competencias adquiridas

| Área | Competencias |
|------|--------------|
| **Frontend** | Angular 22, señales, SASS, Chart.js, accesibilidad WCAG |
| **Backend** | Spring Boot 4.1.0, arquitectura hexagonal, JPA, MapStruct, ETags |
| **DevOps** | Docker, Kubernetes, k3s, Helm, Kustomize, Flux, GitOps |
| **CI/CD** | GitLab CI, Kaniko, Docker-in-Docker, caché S3 |
| **Testing** | JUnit, Mockito, Testcontainers, Vitest, Playwright, Pact, k6 |
| **Gestión** | PRINCE2 adaptado, documentación técnica, gestión de riesgos |
| **Seguridad** | CSP, cabeceras HTTP, control de concurrencia, sealed secrets |

---

## 10. Aprobación del cierre

| Rol | Firma | Fecha |
|-----|-------|-------|
| Executive / Project Manager | Lira Acedo Gijón | 20/09/2026 |

---

## 11. Anexos

- [Business Case](business-case.md)
- [Product Breakdown Structure](pbs.md)
- [Quality Register, Lessons Log, Issue Register](logs.xlsx)
- [Daily Log](daily-log.md)
- [End Stage Reports](end-stage-report-1.md) — [Fase 1](end-stage-report-1.md), [Fase 2](end-stage-report-2.md), [Fase 3](end-stage-report-3.md), [Fase 4](end-stage-report-4.md)
- [Project Closure Notification](project-closure-notification.md)
- [ARCHITECTURE.md](../ARCHITECTURE.md)

---

*Este informe se archiva en `docs/prince2/end-project-report.md` y sirve como documento de cierre formal del proyecto TaskBoard.*