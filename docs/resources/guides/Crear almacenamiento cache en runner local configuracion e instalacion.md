---
tags:
  - gitlab-runner
  - cache-runner
  - ci-cd
  - devops
  - docker
  - minio
  - documentacion
fecha: 2026-07-23
notas:
---

---
## ✅ Requisitos previos

- **Docker** instalado y funcionando.
- **GitLab Runner** ya configurado (ejecutándose como servicio o en Kubernetes).
- **Acceso a la red** para que el Runner pueda comunicarse con MinIO (puertos `9000` y `9001` abiertos si es necesario).

---

## 🚀 Paso 1: Levantar MinIO con Docker

### 1.1 Crear directorio para datos persistentes

Los datos de MinIO deben persistir fuera del contenedor para no perderlos al reiniciar.

```bash
mkdir -p ~/minio/data
```

### 1.2 Ejecutar el contenedor

```bash
docker run -d \
  --restart always \
  --name minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -v ~/minio/data:/data \
  -e "MINIO_ROOT_USER=admin" \
  -e "MINIO_ROOT_PASSWORD=tu_contraseña_segura" \
  quay.io/minio/minio server /data --console-address ":9001"
```

**Explicación de los parámetros**:

| Parámetro | Descripción |
|-----------|-------------|
| `-d` | Ejecuta en segundo plano (modo *detached*). |
| `--restart always` | Reinicia automáticamente si falla o al reiniciar Docker. |
| `-p 9000:9000` | Puerto para la **API S3** (usado por el Runner). |
| `-p 9001:9001` | Puerto para la **consola web** de administración. |
| `-v ~/minio/data:/data` | Monta el directorio local para persistencia. |
| `-e MINIO_ROOT_USER` | Usuario administrador (cámbialo en producción). |
| `-e MINIO_ROOT_PASSWORD` | **¡IMPORTANTE!** Usa una contraseña robusta (mínimo 8 caracteres, mezcla de mayúsculas, minúsculas, números y símbolos). No uses `12345678` en entornos reales. |

> **⚠️ Advertencia de seguridad**: La contraseña `12345678` es extremadamente débil. En producción, genera una aleatoria con `openssl rand -base64 32` y guárdala en un gestor de secretos.

---

## 🌐 Paso 2: Acceder a la consola web y crear un Bucket

1. Abre tu navegador y ve a `http://<IP_DEL_SERVIDOR>:9001` (ej. `http://192.168.1.110:9001`).
2. Inicia sesión con el usuario y contraseña que configuraste.
3. En el menú lateral, haz clic en **Buckets** → **Create Bucket**.
4. Ponle un nombre, por ejemplo: **`gitlab-runner-cache`**.
5. Haz clic en **Create Bucket**. (Deja el resto de opciones por defecto).

---

## 🔑 Paso 3: Crear un Access Key (Service Account) para el Runner

Necesitas credenciales específicas para que el Runner pueda leer/escribir en el bucket. Puedes hacerlo desde la consola web o con la línea de comandos (`mc`). Recomendamos usar `mc` para mayor claridad.

### 3.1 Instalar el cliente `mc` (si no lo tienes)

```bash
wget https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/
```

### 3.2 Configurar un alias para tu servidor MinIO

```bash
mc alias set myminio http://localhost:9000 admin "tu_contraseña_segura"
```

> Sustituye `localhost` por la IP real si ejecutas `mc` desde otra máquina.

### 3.3 Crear el Access Key para el usuario `admin`

```bash
mc admin user svcacct add myminio admin
```

El comando devolverá algo como:

```
Access Key: NI5FBM0XUOO5G5EVZ4AK
Secret Key: m+VEGGITcG20dPjmO87oxZm2Rfd6sXsgSnviRi1O
Expiration: no-expiry
```

**Guarda estas claves en un lugar seguro**, ya que el `Secret Key` no se volverá a mostrar.

> 🔍 **Alternativa**: También puedes crear el Access Key desde la consola web, en la sección **Access Keys** (antes llamada *Service Accounts*).

---

## ⚙️ Paso 4: Configurar GitLab Runner para usar el caché S3

Ahora edita el archivo `config.toml` de tu GitLab Runner (normalmente en `/etc/gitlab-runner/config.toml` o en el directorio de instalación).

Localiza el bloque `[[runners]]` que quieras modificar y añade (o actualiza) la sección `[runners.cache]`:

```toml
[[runners]]
  # ... tus configuraciones existentes (URL, token, executor, etc.) ...

  [runners.cache]
    Type = "s3"
    Path = "cache"               # Carpeta virtual dentro del bucket (opcional)
    Shared = false               # Pon true si varios runners comparten la misma caché

    [runners.cache.s3]
      ServerAddress = "192.168.1.110:9000"   # IP o dominio de MinIO (sin http://)
      AccessKey = "NI5FBM0XUOO5G5EVZ4AK"     # El Access Key generado
      SecretKey = "m+VEGGITcG20dPjmO87oxZm2Rfd6sXsgSnviRi1O"  # El Secret Key
      BucketName = "gitlab-runner-cache"     # El bucket que creaste
      Insecure = true                        # true si usas HTTP (sin SSL)
```

**Puntos clave**:
- `ServerAddress`: **sin** `http://` ni `https://`, solo IP:puerto.
- `Insecure = true` es **obligatorio** si no has configurado SSL en MinIO. En producción, habilita HTTPS y pon `Insecure = false`.
- Si tu Runner está en el mismo host, usa `ServerAddress = "host.docker.internal:9000"` (en Windows/Mac) o la IP de la interfaz de red.

### 4.1 Reiniciar el Runner para aplicar cambios

```bash
sudo gitlab-runner restart
```

---

## ✅ Verificación

Para comprobar que todo funciona, ejecuta un pipeline que use caché. En los logs del trabajo deberías ver algo como:

```
Restoring cache
Using presigned URL for cache download
Downloading cache from http://192.168.1.110:9000/...
Successfully extracted cache
```

Si ves errores de conexión, revisa:
- Firewall (puertos `9000` y `9001` abiertos).
- Que la IP en `ServerAddress` sea accesible desde el Runner.
- Que el bucket existe y las credenciales son correctas.

---

## 🔐 Buenas prácticas y recomendaciones

| Aspecto | Recomendación |
|---------|---------------|
| **Contraseñas** | Usa generadores de contraseñas seguras. Nunca subas credenciales al repositorio. |
| **Persistencia** | Monta un volumen externo (NFS, EBS, etc.) para producción. |
| **SSL** | Configura certificados TLS para MinIO y cambia `Insecure = false`. |
| **Backups** | Realiza copias de seguridad periódicas del directorio `~/minio/data`. |
| **Monitorización** | Utiliza las métricas de MinIO (puerto `9000/metrics`) para supervisar el estado. |
| **Actualizaciones** | Mantén actualizada la imagen de MinIO: `docker pull quay.io/minio/minio:latest`. |

---

## 🧠 Solución de problemas comunes

| Problema | Posible solución |
|----------|------------------|
| El Runner no encuentra el bucket | Verifica el nombre exacto del bucket (distingue mayúsculas). |
| Error `403 Forbidden` | Asegúrate de que el Access Key tenga permisos de escritura en el bucket. |
| Error de conexión `connection refused` | Comprueba que MinIO está corriendo (`docker ps`) y que el puerto `9000` está expuesto. |
| La caché no se restaura | Comprueba la ruta `Path` en la configuración y que el trabajo anterior subió la caché. |

---

## 📚 Recursos adicionales

- [Documentación oficial de MinIO](https://min.io/docs/minio/linux/index.html)
- [Documentación de GitLab Runner sobre caché S3](https://docs.gitlab.com/runner/configuration/advanced-configuration.html#the-runnerscaches3-section)