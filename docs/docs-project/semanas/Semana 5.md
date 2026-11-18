---
tags:
  - docker
  - dockerfile
  - angular
  - nginx
  - docker-compose
  - gitlab-container-registry
  - ci-cd
  - github-actions
  - prince2
  - documentacion
fecha: 2026-06-17
notas:
---
---
## 🎯 Objetivo 1 – Dockerizar el frontend (Angular)

### ¿Qué debes aprender?
- Cómo crear un **Dockerfile multi‑etapa** para una aplicación Angular.
- La diferencia entre servir Angular con `ng serve` (desarrollo) y con un servidor web como **Nginx** (producción).
- Cómo exponer el puerto adecuado y manejar las variables de entorno en el contenedor.

### ¿Qué debes hacer?
1. Crear un `Dockerfile` en la raíz del proyecto frontend (`frontend/Dockerfile`).
2. La primera etapa debe usar una imagen base con Node.js para instalar las dependencias (`npm ci`) y compilar la aplicación Angular (`ng build`).
3. La segunda etapa debe usar una imagen ligera de **Nginx** para copiar los archivos generados (`dist/`) y servirlos.
4. Construir la imagen localmente con `docker build`.
5. Ejecutar un contenedor a partir de esa imagen y verificar que la aplicación se ve en `http://localhost:4200` (o el puerto que configures).
6. Probar que el frontend se conecta correctamente al backend (asegúrate de que las URLs de la API apunten a `http://localhost:8080` o al nombre del servicio en Docker Compose).

---

## 🎯 Objetivo 2 – Completar el `docker-compose.yml` con todos los servicios

### ¿Qué debes aprender?
- Cómo orquestar múltiples servicios con **Docker Compose**.
- Cómo configurar redes, volúmenes y variables de entorno para que los contenedores se comuniquen entre sí.
- La diferencia entre `depends_on` y la espera real de disponibilidad de un servicio.

### ¿Qué debes hacer?
1. Ampliar el archivo `compose.yaml` (o `docker-compose.yml`) que ya tienes, añadiendo el servicio del **frontend**.
2. Asegurarte de que los tres servicios (`frontend`, `backend`, `postgres`) estén en la misma red (puedes reutilizar la red externa `mi-red` o crear una red interna de Compose).
3. Configurar las variables de entorno del backend para que se conecte al servicio `postgres` usando el nombre del contenedor (no `localhost`).
4. Configurar el frontend para que las peticiones a la API apunten al servicio `backend` (esto puede hacerse mediante un proxy Nginx o configurando la URL de la API en Angular).
5. Levantar todo el stack con `docker compose up -d --build` y verificar:
   - Frontend accesible en `http://localhost:4200`.
   - Backend accesible en `http://localhost:8080/api/tasks`.
   - Persistencia de datos en PostgreSQL (crear una tarea desde el frontend y comprobar que aparece tras recargar).

---

## 🎯 Objetivo 3 – Publicar imágenes en GitLab Container Registry

### ¿Qué debes aprender?
- Cómo autenticarse en **GitLab Container Registry** desde tu máquina local y desde el pipeline de CI/CD.
- Cómo etiquetar y subir imágenes Docker a un registry privado/público.
- La convención de nombres de GitLab Registry: `registry.gitlab.com/<usuario>/<proyecto>/<imagen>`.

### ¿Qué debes hacer?
1. Iniciar sesión en GitLab Container Registry desde tu terminal local con `docker login registry.gitlab.com`.
2. Construir la imagen del backend con la etiqueta adecuada (`registry.gitlab.com/tu-usuario/taskboard/backend:latest`).
3. Subir la imagen con `docker push`.
4. Repetir el proceso para el frontend.
5. Verificar en la interfaz web de GitLab (en **Packages & Registries → Container Registry**) que ambas imágenes aparecen.
6. (Opcional) Automatizar este proceso en el pipeline de GitLab CI, añadiendo un stage `docker-push` que haga el build y push usando las credenciales predefinidas del pipeline (`CI_REGISTRY_USER`, `CI_REGISTRY_PASSWORD`).

---

## 🎯 Objetivo 4 – Pruebas unitarias del backend (JUnit + Mockito)

### ¿Qué debes aprender?
- Configurar un entorno de pruebas unitarias con **JUnit 5** y **Mockito** en Spring Boot.
- Cómo simular dependencias (como `TaskRepository`) con `@Mock` e inyectarlas en el servicio con `@InjectMocks`.
- La diferencia entre tests unitarios (aislados) y tests de integración (con contexto Spring y base de datos).

### ¿Qué debes hacer?

1. **Añadir las dependencias de prueba** (si no las tienes ya)
    - Revisa tu `pom.xml` y asegúrate de que tienes `spring-boot-starter-test` (incluye JUnit 5, Mockito, AssertJ) y `mockito-core`.
    - Normalmente el starter de test ya las incluye, así que no deberías necesitar añadir nada extra.
2. **Crear la clase de prueba para `TaskServiceImpl`**
    - Crea una clase `TaskServiceImplTest` en el directorio `src/test/java/` dentro del paquete correspondiente al servicio (por ejemplo, `com.project2026.taskboard.service.impl`).
    - Anota la clase con `@ExtendWith(MockitoExtension.class)` para habilitar Mockito.
3. **Configurar el mock y el servicio bajo prueba**
    - Declara un campo `@Mock TaskRepository taskRepository`.
    - Declara un campo `@InjectMocks TaskServiceImpl taskService`.
    - Esto inyecta el repositorio simulado en la implementación del servicio.
4. **Escribir pruebas unitarias para los métodos principales**
    - **`findAll()`**:
        - Crea una lista de tareas de ejemplo.
        - Usa `when(taskRepository.findAll()).thenReturn(listaDeTareas)` para simular la respuesta.
        - Llama a `taskService.findAll()` y verifica con `assertEquals` o `assertThat` que la lista devuelta coincide y el método del repositorio fue llamado una vez (`verify(taskRepository, times(1)).findAll()`).
    - **`create(Task task)`**:
        - Crea una tarea de entrada (sin ID).
        - Usa `when(taskRepository.save(any(Task.class))).thenReturn(tareaConId)` para simular el guardado.
        - Llama a `taskService.create(tareaSinId)` y verifica que la tarea devuelta tiene ID y el repositorio fue llamado una vez.
    - **`update(Long id, Task task)`**:
        - Simula la búsqueda con `when(taskRepository.findById(id)).thenReturn(Optional.of(tareaExistente))`.
        - Simula el guardado con `when(taskRepository.save(any(Task.class))).thenReturn(tareaActualizada)`.
        - Llama a `taskService.update(id, tareaModificada)` y verifica que el resultado tiene los datos actualizados.
    - **`delete(Long id)`**:
        - Verifica que al llamar a `taskService.delete(id)` se invoca `taskRepository.deleteById(id)` una vez.
5. **Ejecutar las pruebas**
    - Ejecuta `./mvnw test` en el directorio `backend/taskboard`.
    - Asegúrate de que todas las pruebas pasan.

---

## 🔧 Petición de cambio pendiente 

Si tienes tiempo esta semana, puedes avanzar en la creación del pipeline mirror en **GitHub Actions** (`.github/workflows/ci.yml`). No es obligatorio para la Fase 2, pero suma valor al portafolio. Si decides posponerla, mantén el issue como `Pendiente`.
### 📋 Resumen de pasos 

1. **Crear el archivo** `.github/workflows/ci.yml`.
2. **Definir** `name`, `on`, `jobs`.
3. **Job `build-backend`**: checkout, setup-java, `mvn clean compile`.
4. **Job `test-backend`**:
    - `needs: build-backend`
    - `services: postgres` con variables de entorno y puerto.
    - Steps: checkout, setup-java, instalar cliente PostgreSQL, ejecutar `init.sql` contra `localhost`, arrancar app con perfil específico para GitHub, `sleep`, `curl -f`.
5. **Crear el perfil** `application-test-github.properties` con `jdbc:postgresql://localhost:5432/taskboard`.
6. **Guardar la contraseña** de PostgreSQL como secreto en GitHub.
7. **Hacer push** a GitHub y verificar que el pipeline se ejecuta.

### ⚙️ Configuración adicional necesaria

Para que esta plantilla funcione, debes hacer dos ajustes importantes en tu proyecto:

1. **Crear el archivo de perfil para GitHub Actions**:  
    Dentro de `backend/taskboard/src/main/resources/`, crea un archivo llamado **`application-test-github.properties`** con este contenido (la URL apunta a `localhost`, no a `postgres`):
    ```properties
    spring.datasource.url=jdbc:postgresql://localhost:5432/taskboard
    spring.datasource.username=tapulira
    spring.datasource.password=${POSTGRES_PASSWORD}
    spring.jpa.hibernate.ddl-auto=validate
    ```
    _Nota: Aquí la contraseña se leerá de la variable de entorno `POSTGRES_PASSWORD` que GitHub define a partir de tu secreto._
2. **Configurar el secreto en GitHub**:  
    Ve a tu repositorio en GitHub > **Settings** > **Secrets and variables** > **Actions**.  
    Crea un **"New repository secret"** llamado `POSTGRES_PASSWORD` con el valor `12345` (o la contraseña que uses).

---

## 📄 Documentación PRINCE2 asociada

- **Quality Register**: añade comprobaciones para el Dockerfile del frontend (Q17), el `docker-compose.yml` completo (Q18), las imágenes en GitLab Registry (Q19) y las pruebas unitarias del backend (Q20).
- **PBS**: marca como completados los puntos correspondientes al Dockerfile del frontend, el compose completo y la publicación en GitLab Registry.
- **Daily Log**: registra las actividades diarias.
- **Lessons Log**: refleja lo aprendido sobre Docker multi‑etapa con Angular, publicación en registries y pruebas unitarias con Mockito.

---

## ✅ Checklist de la Semana 5

- [x] Dockerfile del frontend creado y funcional. ✅ 2026-06-21
- [x] Imagen del frontend construida y contenedor probado localmente. ✅ 2026-06-21
- [x] `docker-compose.yml` completo con los tres servicios. ✅ 2026-06-21
- [x] Stack funcionando (`frontend` ↔ `backend` ↔ `postgres`). ✅ 2026-06-21
- [x] Imágenes del backend y frontend publicadas en GitLab Container Registry. ✅ 2026-06-22
- [x] Tests unitarios de `TaskServiceImpl` implementados y pasando. ✅ 2026-06-23
- [x] Quality Register, Daily Log y Lessons Log actualizados. ✅ 2026-06-23

---