---
tags:
  - sonarqube
  - tests
  - maquina-virtual
  - cache-runner
  - minio
  - documentacion
  - prince2
fecha: 2026-07-17
notas:
---
---
## 🎯 Objetivo 1 – Instalar y configurar SonarQube/SonarCloud en local (I157)

### ¿Qué debes aprender?
- Qué es **SonarQube** y **SonarCloud**, y cómo ayudan al análisis estático de código.
- Cómo instalar SonarQube localmente (con Docker) o conectar tu IDE a SonarCloud.
- Cómo ejecutar un análisis, interpretar los resultados y corregir los problemas más comunes (bugs, vulnerabilidades, code smells).

### ¿Qué debes hacer?
1. **Elegir entre SonarQube local o SonarCloud**:
   - **SonarQube local**: levántalo con Docker (`docker run -d --name sonarqube -p 9000:9000 sonarqube:lts-community`).
   - **SonarCloud**: crea una cuenta gratuita (si no la tienes) y añade tu repositorio público/privado.
2. **Conectar tu proyecto**:
   - Para SonarQube local, genera un token de autenticación y configura el archivo `sonar-project.properties` (o pasa parámetros al comando).
   - Para SonarCloud, sigue los pasos de la interfaz para analizar con GitHub Actions o desde línea de comandos.
3. **Ejecutar el análisis**:
   - Backend: `mvn sonar:sonar -Dsonar.host.url=http://localhost:9000 -Dsonar.login=TU_TOKEN`
   - Frontend: usa el plugin de SonarScanner para Angular o ejecuta `npx sonar-scanner` (si lo prefieres).
4. **Revisar los resultados** y anotar los issues más relevantes (seguridad, duplicación, cobertura, etc.).
5. **Corregir los warnings críticos** que puedas solucionar en esta semana (por ejemplo, eliminar código muerto, añadir tests para mejorar cobertura).
6. **Documentar** en `docs/apuntes/guia-sonarqube.md` el proceso de instalación, configuración y ejecución, para futuras referencias.

### 🔍 Pistas para investigar
- La documentación oficial de SonarQube: [sonarqube.org](https://www.sonarqube.org/).
- El plugin de Maven para SonarQube ya está disponible en el `pom.xml` (si no, añádelo).
- Para Angular, el `sonar-scanner` puede configurarse con un archivo `sonar-project.properties` en la raíz del frontend.

---

## 🎯 Objetivo 2 – Refactorizar los tests del backend (I158)

### ¿Qué debes aprender?
- Cómo identificar duplicación de código en los tests y extraer configuraciones comunes.
- Buenas prácticas para escribir tests mantenibles: nombres descriptivos, uso de helpers, y clases base.
- Cómo organizar los tests para que sean fáciles de leer y modificar.

### ¿Qué debes hacer?
1. **Revisar todas las clases de test del backend** (`*Test.java`):
   - Identificar configuraciones repetidas (por ejemplo, mocks de `TaskRepository`, inicialización de `TaskBuild`, etc.).
2. **Crear una clase base** (por ejemplo, `BaseServiceTest`) que contenga la configuración común:
   - `@Mock` del repositorio, `@InjectMocks` del servicio, y métodos de utilidad para crear datos de prueba.
3. **Extraer fábricas de datos** en una clase helper (si no existe ya) y centralizar la creación de objetos `Task`, `TaskRequestDTO`, `TaskResponseDTO`.
4. **Unificar la nomenclatura de los métodos de prueba**: usar el patrón `should_ExpectedBehavior_When_Condition` o `methodName_ShouldReturn_When` para que sea consistente.
5. **Añadir comentarios** breves en los tests complejos (sin excederse) para que sean autoexplicativos.
6. **Ejecutar todos los tests** (`mvn test`) y verificar que siguen pasando tras la refactorización.

### 🔍 Pistas para investigar
- Revisa la clase `TaskTestFactory` o `TaskBuild` que ya tienes para reutilizarla en todos los tests.
- En los tests de integración (Testcontainers), podrías extraer la configuración del contenedor a una clase base.

---

## 🎯 Objetivo 3 – Crear una guía de instalación de k3s paso a paso (I159)

### ¿Qué debes aprender?
- Cómo redactar una documentación técnica clara y estructurada.
- Qué información es útil para alguien que quiera replicar tu entorno (requisitos, comandos, capturas de pantalla).

### ¿Qué debes hacer?
1. **Redactar el documento** `docs/apuntes/guia-k3s.md` con el siguiente contenido:
   - **Requisitos previos**: hardware, software (VirtualBox, Ubuntu Server ISO, conexión SSH).
   - **Creación de la VM**: pasos de instalación de VirtualBox, configuración de red (bridge, IP estática).
   - **Instalación de Ubuntu Server**: selección de paquetes (OpenSSH), configuración de usuario.
   - **Instalación de k3s**: comando `curl -sfL https://get.k3s.io | sh -` y verificación con `kubectl`.
   - **Copia del kubeconfig** a la máquina local.
   - **Instalación de NGINX Ingress Controller** (o Traefik si decides usarlo).
   - **Despliegue de la aplicación** con Kustomize.
   - **Prueba de acceso** desde el navegador.
2. **Incluir capturas de pantalla** (o comandos copiables) para cada paso crítico.
3. **Revisar que la guía es autocontenida**: que alguien con conocimientos básicos pueda seguirla.
4. **Añadir una sección de solución de problemas** (errores comunes como puertos bloqueados, problemas de red, etc.).
5. **Haz commit** del documento y actualiza el Issue Register.

### 🔍 Pistas para investigar
- Consulta la documentación oficial de k3s: [docs.k3s.io](https://docs.k3s.io/installation).
- Revisa tu Daily Log de la Semana 10 para extraer los comandos reales que usaste.

---

## 🎯 Objetivo 4 – Exportar la máquina virtual como imagen (I173)

### ¿Qué debes aprender?
- Cómo exportar una VM de VirtualBox a un formato portátil (`.ova`).
- Cómo almacenar la imagen fuera del repositorio (por su tamaño) y documentar cómo importarla.

### ¿Qué debes hacer?
1. **Asegúrate de que la VM está apagada**.
2. En VirtualBox, ve a **Archivo > Exportar servicio virtualizado...** y selecciona la VM.
3. Elige el formato **Open Virtualization Format 2.0** (`.ova`) y guarda el archivo en un lugar seguro (por ejemplo, Google Drive, un disco externo o Git LFS si tienes espacio).
4. **Documenta el proceso de importación** en la misma guía de k3s (o en un anexo):
   - Cómo importar la `.ova` en VirtualBox.
   - Cómo configurar la red (bridge) para que funcione en otro equipo.
   - Cómo actualizar las credenciales y el kubeconfig si es necesario.
5. **Añade un enlace** al archivo `.ova` (si está en la nube) en la documentación, pero sin exponer credenciales.
6. **Actualiza el Issue Register** (I173) a `Resuelto`.

### 🔍 Pistas para investigar
- El tamaño de la imagen puede ser grande; comprímela con `7z` o similar si es necesario.
- Si usas Git LFS, asegúrate de que el repositorio lo soporta.

---

## 🎯 Objetivo 5 – Configurar un servidor de caché local para el runner de GitLab (I182)

### ¿Qué debes aprender?
- Cómo funciona la caché en GitLab CI y por qué es útil para reducir tiempos de ejecución.
- Cómo configurar un servidor S3-compatible (MinIO) como backend de caché.
- Cómo conectar el runner de GitLab a ese servidor.

### ¿Qué debes hacer?
1. **Levantar MinIO** en tu máquina local (o en la VM de k3s) usando Docker:
   ```bash
   docker run -d --name minio -p 9000:9000 -p 9001:9001 \
     -e MINIO_ROOT_USER=admin -e MINIO_ROOT_PASSWORD=admin123 \
     minio/minio server /data --console-address ":9001"
   ```
2. **Crear un bucket** para la caché (por ejemplo, `gitlab-runner-cache`).
3. **Configurar el runner de GitLab** para que use este servidor como caché:
   - Edita el archivo `config.toml` del runner (normalmente en `~/.gitlab-runner/config.toml`).
   - Añade la sección `[[runners.cache]]` con el tipo `s3` y las credenciales de MinIO.
4. **Probar** que un pipeline (por ejemplo, el job de build del frontend) reutiliza la caché del runner.
5. **Documentar** el proceso en `docs/apuntes/guia-cache-runner.md`.

### 🔍 Pistas para investigar
- La documentación oficial de GitLab sobre caché S3: [GitLab Runner Cache](https://docs.gitlab.com/runner/configuration/advanced-configuration.html#the-runnerscache-section).
- Las credenciales de MinIO pueden ser las que configures (admin/admin123). Asegúrate de que el runner pueda acceder a la IP y puerto.

---

## 📋 Documentación PRINCE2 asociada

- **Quality Register**: añade las siguientes comprobaciones para la Semana 11:
  - **Q143** – Análisis de SonarQube ejecutado y principales issues corregidos.
  - **Q144** – Tests del backend refactorizados y pasando.
  - **Q145** – Guía de instalación de k3s completada y revisada.
  - **Q146** – Imagen `.ova` de la VM exportada y documentada.
  - **Q147** – Servidor de caché (MinIO) configurado y funcionando en el runner.
- **Issue Register**: actualiza los estados de I157, I158, I159, I173 e I182 (esta última deberías crearla si no existe) a `Resuelto` al finalizar la semana.
- **Lessons Log**: añade las lecciones aprendidas durante la instalación de SonarQube, la refactorización de tests y la configuración del runner.
- **Daily Log**: registra el progreso diario.

---

## ✅ Checklist de la Semana 11

- [x] SonarQube/SonarCloud instalado y primer análisis ejecutado.
- [x] Principales issues corregidos (al menos los de severidad alta).
- [x] Tests del backend refactorizados (extracción de clases base, helpers, nomenclatura unificada).
- [x] `mvn test` pasa tras la refactorización.
- [x] Guía de instalación de k3s redactada (`docs/apuntes/guia-k3s.md`).
- [x] Imagen `.ova` de la VM exportada y almacenada externamente.
- [x] Servidor MinIO levantado y runner configurado para usar caché S3.
- [x] Pipeline verificado usando la caché local.
- [ ] Quality Register, Lessons Log y Daily Log actualizados.

---

