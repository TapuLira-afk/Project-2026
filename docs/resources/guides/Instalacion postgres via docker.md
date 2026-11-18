---
tags:
  - postgresql
  - docker
  - guia
fecha: 2026-06-12
notas:
---
---
Comando para inicializar postgres:
```bash
docker run -d --name proyect2026 -e POSTGRES_USER=tapulira -e POSTGRES_PASSWORD=12345 -e POSTGRES_DB=Taskbord -p 5432:5432 -v postgres-data:/home/tapulira/Documentos/contenedores_docker/ postgres:latest
```
Inicializar shell de progrest:
``` bash
docker exec -it proyect2026 psql -U tapulira taskboard
```
Crear base de datos:
``` sql
CREATE DATABASE "Taskboard";
```
Conectar a la base de datos:
``` sql
\c "Taskboard"
```
Crear tipo ENUM:
```sql
CREATE TYPE status_task AS ENUM ('To Do', 'In Progress', 'Done');
```
Crear tabla en la base de datos:
``` sql
CREATE TABLE task (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status status_task NOT NULL
);
```
Ver contenido de una tabla:
```sql
SELECT * FROM task;
```
Realizar inserts:
``` sql
INSERT INTO task (title, description, status) 
VALUES ('Aprender Angular', 'Estudiar componentes', 'To Do');
```
Comando para ver la base de datos:
```bash
\l
```
Comando para salir de vistas:
```bash
\q
```
Comandos utililes docker:
``` bash
# Comando para ver contenedores inicializados
docker ps

# Comando para ver contenedores inicializados y los no inicializados
docker ps -a

# Esto elimina todas las filas y reinicia el contador de IDs a 1.
TRUNCATE TABLE task RESTART IDENTITY;

ALTER TABLE task ADD COLUMN due_date DATE;

DROP TABLE history;
```