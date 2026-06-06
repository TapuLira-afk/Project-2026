# Daily Log – TaskBoard

## Fase 1 – 2 al 30 de Junio de 2026

### Resumen de actividades
- **Día 2:** Creación del proyecto Angular con Bootstrap. Maquetación del tablero Kanban estático.
- **Día 3:** Configuración del proyecto Spring Boot con Spring Web, JPA, H2.
  - Problema: @GetMapping("/search") no respondía en /api/tasks → Solución: quitar "/search"
- **Día 4:** Estudio de PRINCE2. También se creo plantillas para los documentos a realizar dentro de la metodología PRINCE2.
- **Dia 5**: Creación de la documentación necesaria del proyecto:
	- Project-brief.md: documento de arranque de PRINCE2.
	- Readme.md: Explicación e indices del proyecto.
	- Useful-links.md: Documento donde se detalla los enlaces de los recursos utilizados durante el proyecto.
	- Conexión del frontend Angular con el backend Spring Boot. 
		- Creación del servicio `TaskService` en Angular con `HttpClient`.
		- Creación de las interfaces Task y Column.
		- Configuración de CORS en el backend para permitir peticiones desde `localhost:4200`. 
		- Visualización de las tareas en el taskboard.
		- Resolución de errores durante el proceso de visualización de las tares I01, I02, I03 y I04.
			- Errores detallados en Issue Register.
### Lecciones aprendidas (preliminar)
- PRINCE2.
- Conceptos básicos de estilos de Bootstrap 5.
- Redactar documentación clave al inicio del proyecto.
- Verificar convenciones de nombres en repositorios Spring Data JPA.
- Inicializar siempre arrays vacíos en componentes Angular que consumen APIs.
- Evitar iteraciones sobre datos asíncronos fuera del callback de respuesta.
- Habilitar CORS en desarrollo de forma segura y limitada.