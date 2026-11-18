---
tags:
  - docker
  - dockerfile
  - angular
  - nginx
  - frontend
  - contenedores
  - comandos
fecha: 2026-06-21
notas:
---
---
## Crear fichero dockerfile en la raíz del proyecto
```dockerfile
FROM node:alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build -- --configuration=production

FROM nginx:alpine

COPY --from=build /app/dist/frontend/browser/ /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

## Crear fichero .dockerignore
```dockerignore
# ================================
# Node and build output
# ================================
node_modules
dist
out-tsc
.angular
.cache
.tmp

# ================================
# Testing & Coverage
# ================================
coverage
jest
cypress
cypress/screenshots
cypress/videos
reports
playwright-report
.vite
.vitepress

# ================================
# Environment & log files
# ================================
*.env*
!*.env.production
*.log
*.tsbuildinfo

# ================================
# IDE & OS-specific files
# ================================
.vscode
.idea
.DS_Store
Thumbs.db
*.swp

# ================================
# Version control & CI files
# ================================
.git
.gitignore

# ================================
# Docker & local orchestration
# ================================
Dockerfile
Dockerfile.*
.dockerignore
docker-compose.yml
docker-compose*.yml

# ================================
# Miscellaneous
# ================================
*.bak
*.old
*.tmp
```

## Crear fichero de configuración personalizado para nginx en la raíz del proyecto
```conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Creamos la imagen del proyecto:
```bash
docker build -t taskboard_fronted .
```

## Creamos el contenedor docker:
```bash
docker run -d --name taskboard-frontend -it -p 80:80 taskboard_fronted
```

## Comandos importantes:

### Comprobar contenido de la carpeta html del contenedor:
```bash
docker exec -it [nombre_contenedor] ls -la /usr/share/nginx/html
```

