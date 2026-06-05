# Project Brief – TaskBoard

## 1. Definición del proyecto

**Nombre del proyecto:** TaskBoard  
**Tipo de proyecto:** Desarrollo de software (aprendizaje práctico)  
**Descripción breve:**  
Desarrollar una aplicación web de gestión de tareas que permita crear, visualizar, editar y mover tareas entre columnas. El proyecto integra un varias tecnologías con el objetivo principal de aplicar conocimientos en un entorno realista y aprender conceptos nuevos.

## 2. Justificación (Business Case preliminar)

**Motivos:**

- Consolidar el aprendizaje de tecnologías modernas de desarrollo full‑stack (Angular, Spring Boot, Docker, Kubernetes, CI/CD).
- Aplicar la metodología PRINCE2 en un proyecto real para adquirir habilidades de gestión.
- Construir un portafolio demostrable que refleje la capacidad de integración de herramientas y buenas prácticas.

**Beneficios esperados:**

- Aplicación funcional desplegable en contenedores y orquestada con Kubernetes.
- Pipeline de CI/CD completamente automatizado.
- Documentación completa de gestión (PRINCE2) y técnica.
- Perfil profesional reforzado con un proyecto tangible.

## 3. Producto del proyecto (Project Product Description)

| Producto                     | Descripción                                                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Aplicación TaskBoard**     | Frontend en Angular con Bootstrap 5, tablero Kanban interactivo, formularios de creación/edición.                                                    |
| **API REST**                 | Backend en Spring Boot con arquitectura hexagonal, persistencia en PostgreSQL y pruebas con Testcontainers.                                          |
| **Pipeline CI/CD**           | Workflows de GitHub Actions para construir, probar y desplegar automáticamente la aplicación.                                                        |
| **Entorno Dockerizado**      | Imágenes Docker para frontend y backend, archivo `docker-compose.yml` para desarrollo local.                                                         |
| **Despliegue en Kubernetes** | Manifiestos YAML listos para clúster local o cloud.                                                                                                  |
| **Documentación PRINCE2**    | Project Brief, Business Case, Risk Register, Quality Register, Issue Register, Lessons Log, PID, Stage Plans, End Stage Reports, End Project Report. |
| **README y Architecture**    | Documentación técnica para desarrolladores (cómo ejecutar, decisiones de arquitectura).                                                              |

## 4. Criterios de aceptación

- El tablero muestra las tareas obtenidas desde la API y permite moverlas entre columnas.
- La API pasa todos los tests de integración con Testcontainers.
- Las imágenes Docker se generan y publican automáticamente en GitHub Container Registry.
- El pipeline CI/CD se ejecuta sin errores en cada push a la rama principal.
- La aplicación se despliega correctamente en un clúster Kubernetes local y todos los pods están en estado `Running`.
- La documentación PRINCE2 está completa y archivada en la carpeta `docs/prince2/`.

## 5. Exclusiones del proyecto

- No se implementará autenticación real (OAuth, JWT) en esta versión; solo se simulará con un formulario local.
- No se contempla despliegue en un entorno de producción cloud (solo local/demostración).
- No se incluyen pruebas unitarias exhaustivas de todos los componentes (el foco está en integración y CI/CD).

## 6. Riesgos conocidos (resumen inicial)

| Riesgo                                                            | Probabilidad | Impacto |
| ----------------------------------------------------------------- | ------------ | ------- |
| Falta de experiencia previa en Kubernetes                         | Alta         | Medio   |
| Posible sobrecarga por la cantidad de tecnologías                 | Media        | Alto    |
| Dificultad para mantener el ritmo de estudio                      | Media        | Media   |
| Complejidad excesiva de la arquitectura hexagonal para el alcance | Baja         | Bajo    |

## 7. Restricciones

- **Tiempo:** 4 meses (16 semanas), dedicación de 15‑20 horas semanales.
- **Presupuesto:** Herramientas gratuitas (GitHub, Docker, Minikube, H2/PostgreSQL).
- **Recursos:** Una persona (desarrollador + project manager).
- **Tecnologías obligatorias:** Angular, Bootstrap, Spring Boot, Docker, Kubernetes, GitHub Actions, PRINCE2.

## 8. Suposiciones

- Se dispone del hardware adecuado para ejecutar Docker y Kubernetes localmente.
- El conocimiento previo en Java, TypeScript y Git es suficiente para arrancar.
- Las herramientas gratuitas mantendrán condiciones actuales durante todo el proyecto.
- No habrá interrupciones prolongadas por motivos personales.

## 9. Enfoque del proyecto

Se seguirá un ciclo de vida en 4 fases de 4 semanas cada una, adaptando PRINCE2 a un proyecto unipersonal:

- **Fase 1 (Semanas 1‑4):** Fundamentos y primera versión funcional.
- **Fase 2 (Semanas 5‑8):** Docker, arquitectura hexagonal, Testcontainers, CI completo.
- **Fase 3 (Semanas 9‑12):** Kubernetes, despliegue continuo, pruebas de rendimiento.
- **Fase 4 (Semanas 13‑16):** Refinamiento, documentación final y cierre.

Cada fase finalizará con un **End Stage Report** y una revisión del Business Case.

## 10. Roles y responsabilidades

| Rol PRINCE2                  | Asignado a       | Responsabilidades                                  |
| ---------------------------- | ---------------- | -------------------------------------------------- |
| **Project Board (simulado)** | Lira Acedo Gijon | Aprobar fases, autorizar cierre, revisar informes. |
| **Project Manager**          | Lira Acedo Gijon | Planificar, ejecutar, controlar, documentar.       |
| **Team Manager / Developer** | Lira Acedo Gijon | Desarrollar, probar, desplegar.                    |

*Al ser un proyecto unipersonal, todos los roles recaen en la misma persona con separación lógica de responsabilidades.*

## 11. Plan de comunicación

Dado que no hay equipo, la comunicación se limita a:

- Auto‑revisiones semanales del progreso (comparación con el plan).
- Actualización continua del Daily Log y el Issue Register.
- Publicación periódica del avance en el repositorio de GitHub (commits, releases).

## 12. Referencias

- Plan de estudio detallado (documento aparte).
- Documentación PRINCE2 en `docs/prince2/`.
- Repositorio del proyecto: <https://github.com/TapuLira-afk/Project-2026>

## 13. Firmas

| Rol                         | Firma            | Fecha      |
| --------------------------- | ---------------- | ---------- |
| Project Manager / Executive | Lira Acedo Gijon | 05/06/2026 |
