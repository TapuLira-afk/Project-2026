---
tags:
  - nginx
  - proxy
fecha: 2026-06-23
notas:
---
---
En el archivo `nginx.conf` hay que añadir la siguientes lineas:
``` conf
server {
...
    location /nombre_ruta/ {
        proxy_pass http://backend:8080(ruta:puerto);
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🌐 `location /api/`
- Define que todas las peticiones que lleguen a Nginx con una URL que empiece por `/api/` serán gestionadas por este bloque.
- Por ejemplo, cuando el navegador solicita `http://localhost:4200/api/tasks`, Nginx intercepta la petición porque coincide con `/api/` y la redirige según las reglas que vienen a continuación.

## 🚀 `proxy_pass http://backend:8080;`
- Es el núcleo del proxy: redirige la petición entrante al servicio llamado `backend` (nombre del contenedor en Docker Compose) en el puerto `8080`.
- Así, Nginx no sirve el archivo estático, sino que actúa como intermediario: recibe la petición del navegador, la pasa al backend, obtiene la respuesta y se la devuelve al navegador.
- **Importante:** El navegador no sabe que el backend está en otro contenedor; todo parece venir de `localhost:4200`. Esto evita errores de CORS porque la petición la hace Nginx internamente, no el navegador directamente.

## 🧾 `proxy_set_header Host $host;`
- Reescribe el encabezado `Host` de la petición original para que siga siendo el mismo que el navegador envió.
- Algunos backends (Spring Boot incluido) pueden necesitar el `Host` original para generar enlaces o para validación, aunque en tu caso no es crítico, es una buena práctica.

## 🧾 `proxy_set_header X-Real-IP $remote_addr;`
- Añade un encabezado personalizado con la IP real del cliente (navegador) que hizo la petición.
- Útil para auditoría y logs en el backend: podrás ver desde qué IP se originó realmente la solicitud, en lugar de la IP del contenedor Nginx.

## 🧾 `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`
- Agrega la IP del cliente a una lista de proxies por los que ha pasado la petición.
- Si tuvieras varios proxies en cadena, esta cabecera mantiene la trazabilidad. En tu caso, solo tienes Nginx, pero es una práctica estándar para entornos con balanceadores de carga.

## 🧾 `proxy_set_header X-Forwarded-Proto $scheme;`
- Indica al backend el protocolo original utilizado por el cliente (normalmente `http` o `https`).
- Si en producción usaras HTTPS, el backend podría detectar que la conexión original era segura, aunque internamente viaje por HTTP hasta Spring Boot.

---
