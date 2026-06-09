# Business Case – TaskBoard

## 1. Resumen ejecutivo

El proyecto TaskBoard consiste en desarrollar una aplicación web de gestión de tareas tipo Kanban, con el doble objetivo de construir un portafolio profesional y aplicar de forma práctica un stack tecnológico moderno (Angular, Spring Boot, Docker, Kubernetes, GitHub Actions) junto con la metodología de gestión PRINCE2. El proyecto es unipersonal, sin presupuesto económico, y se extenderá durante 20 semanas con una dedicación estimada de 15‑20 horas semanales.

## 2. Razones del proyecto

### 2.1 Necesidad detectada

- Falta de un proyecto integral que demuestre capacidad de desarrollo full‑stack con tecnologías actuales.
- Necesidad de aplicar metodologías de gestión (PRINCE2) en un caso real, no solo teórico.
- Carencia de experiencia práctica en contenerización (Docker), orquestación (Kubernetes) e integración/despliegue continuo (CI/CD).

### 2.2 Oportunidad

- La demanda laboral de perfiles con conocimientos en Spring Boot, Angular, Docker y Kubernetes es alta y sigue creciendo.
- Aprender PRINCE2 de forma aplicada añade una habilidad de gestión valorada.
- El proyecto generará un repositorio público que servirá como carta de presentación ante reclutadores.

## 3. Opciones consideradas

| Opción | Descripción                                                                                                                        | Ventajas                                                                                                                      | Desventajas                                                                  | Seleccionada |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------ |
| A      | Seguir el plan de estudio original de 16 semanas con Azure DevOps                                                                  | Cubre los objetivos iniciales, alineado con herramientas corporativas                                                         | Azure DevOps es de pago, no es open source, menor visibilidad del portafolio | No           |
| B      | Adaptar el plan a 20 semanas, sustituir Azure DevOps por GitHub Actions, añadir GitLab, PostgreSQL real y diseño funcional/técnico | Herramientas gratuitas, mayor visibilidad en GitHub, aprendizaje adicional de GitLab y PostgreSQL, documentación más completa | Mayor duración, posible sobrecarga de contenidos                             | Sí           |
| C      | No realizar el proyecto                                                                                                            | Sin inversión de tiempo                                                                                                       | Se pierde la oportunidad de aprendizaje, no se genera portafolio             | No           |

## 4. Beneficios esperados

| Beneficio | Descripción | Medible | Responsable | Fecha prevista |
|-----------|-------------|---------|-------------|----------------|
| Portafolio profesional | Repositorio público con una app full‑stack desplegable | Sí (repo en GitHub, demo funcional) | PM | Semana 20 |
| Conocimiento técnico | Dominio práctico de Angular, Spring Boot, Docker, Kubernetes, GitHub Actions, GitLab, PostgreSQL | Sí (commits, documentación, app funcionando) | PM | Continuo |
| Conocimiento en gestión | Aplicación real de PRINCE2: documentos, fases, informes | Sí (carpeta docs/prince2 completa) | PM | Semana 20 |
| Empleabilidad | Mejora del CV y perfil de LinkedIn | Sí (repo público, demo, documentación) | PM | Semana 20 |

## 5. Costes estimados

| Concepto | Coste | Tipo (fijo/variable) |
|----------|-------|----------------------|
| Herramientas (GitHub, GitLab, Docker, Minikube, Postman) | 0 € | Fijo |
| Infraestructura cloud (opcional para pruebas) | 0 € (capas gratuitas) | Fijo |
| Tiempo de dedicación (15‑20 h/semana × 20 semanas) | 300‑400 horas | Variable |
| Formación adicional (cursos, suscripciones) | 0 € (recursos gratuitos) | Fijo |

## 6. Riesgos principales (resumen)

Ver [Risk Register](risk-register.md) para el detalle completo. Resumen de los riesgos más relevantes:

- R01: Falta de experiencia previa en Kubernetes (severidad alta).
- R02: Sobrecarga por la cantidad de tecnologías (severidad media).
- R03: Tiempo insuficiente para compaginar estudio y proyecto (severidad alta).
- R04: Posibles incompatibilidades de versiones de dependencias (severidad media).

## 7. Plazos

- Inicio: 2 de junio de 2026
- Fin previsto: 19 de octubre de 2026
- Duración total: 20 semanas (5 fases de 4 semanas)

## 8. Criterios de éxito

- [x] Aplicación funcional con frontend Angular + Bootstrap y backend Spring Boot
- [x] API REST con endpoints CRUD operativos
- [x] Documentación PRINCE2 iniciada (Project Brief, Business Case, registros)
- [ ] Formulario de creación de tareas con validaciones (I06)
- [ ] Respuestas HTTP adecuadas en el backend (I07)
- [ ] Aplicación dockerizada y funcionando con docker‑compose
- [ ] Tests con Testcontainers sobre PostgreSQL real
- [ ] Arquitectura hexagonal aplicada en el backend
- [ ] Pipeline CI/CD con GitHub Actions (o GitLab CI)
- [ ] Aplicación desplegada en Kubernetes (Minikube o clúster cloud)
- [ ] Documentación PRINCE2 completa (PID, Stage Plans, End Stage Reports, End Project Report)
- [ ] Portafolio publicado en GitHub (README, demo, documentación técnica)
- [ ] Aprendizaje de GitLab como herramienta complementaria

## 9. Responsable

- **Project Manager / Executive / Developer:** TapuLira‑afk
- *Todos los roles de PRINCE2 son asumidos por la misma persona en este proyecto unipersonal.*

## 10. Revisión

| Fecha | Revisado por | Comentarios | ¿Sigue siendo viable? |
|-------|-------------|-------------|------------------------|
| 09/06/2026 | PM | Finalizada la Semana 2 (objetivos 1 y 2 completos, objetivo 3 en progreso). Se sustituyó Azure DevOps por GitHub Actions y se añadió GitLab como herramienta complementaria. Los problemas iniciales (I01‑I05) están resueltos. | Sí |
