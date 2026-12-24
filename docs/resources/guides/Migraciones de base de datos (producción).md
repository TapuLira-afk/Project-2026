# Migraciones de base de datos (producción)

## Por qué existe esta guía

En producción (Render + Supabase) el esquema de la base de datos **no se genera ni se actualiza automáticamente**:

- `application.properties` fija `spring.sql.init.mode=never` (línea 9), por lo que `init.sql` **nunca se ejecuta** en Render.
- `application.properties` fija `spring.jpa.hibernate.ddl-auto=validate` (línea 19): Hibernate **solo comprueba** que las tablas coincidan con las entidades; si falta una columna o tabla, la aplicación **no arranca** y termina con `SchemaManagementException`.

El esquema de producción se gestiona **manualmente** desde Supabase (SQL editor o `psql`). `init.sql` (en `backend/taskboard/src/main/resources/`) es la referencia del esquema y la fuente de las migraciones idempotentes; en desarrollo local (`application.properties.local`, `spring.sql.init.mode=always`) Docker Compose sí lo ejecuta.

## Incidente real (F1, commit bfc2be4)

El commit `bfc2be4` añadió el campo `deleted` a la entidad `Task` y la migración idempotente a `init.sql`. La base de datos de producción (Supabase) ya existía y era anterior a ese commit, y la migración nunca se aplicó allí. Resultado:

```
SchemaManagementException: Schema validation: missing column [deleted] in table [task]
```

La aplicación moría al arrancar, Render la reiniciaba y el bucle de reinicios continuaba (con «No open ports detected» mientras la app caía). **No era un bug de código**: era un hueco operativo, la migración no se aplicó en producción.

## Procedimiento para cada cambio de esquema

1. **Actualizar la entidad** (`backend/taskboard/src/main/java/com/project2026/taskboard/domain/models/`) y los tests correspondientes (TDD).
2. **Actualizar `init.sql`** en `src/main/resources/` y `src/test/resources/` con la migración **idempotente**:

   ```sql
   ALTER TABLE task ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;
   ```

   - Siempre `IF NOT EXISTS` (y `DROP ... IF EXISTS` en el `init.sql` de test) para poder reejecutarlo sin errores.
   - Los cambios destructivos (renombrar, borrar columnas) **no** son idempotentes: documentarlos aparte y aplicarlos con cuidado.
3. **Aplicar la misma migración en producción** desde el SQL editor de Supabase (o `psql` con la connection string de producción):

   ```bash
   # Alternativa con psql:
   psql "$SPRING_DATASOURCE_URL" -c "ALTER TABLE task ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;"
   ```

4. **Verificar**: reiniciar el servicio en Render (o esperar al próximo deploy) y comprobar en los logs que la validación de Hibernate pasa y que el health check responde.

## Cómo saber que falta una migración

Si en los logs de Render aparece algo como:

```
Schema validation: missing column [x] in table [y]
```

significa que la base de datos de producción no tiene una columna/tabla que la entidad ya declara. Solución: aplicar la migración idempotente correspondiente (paso 3) — nunca cambiar `ddl-auto` a `update` en producción para «arreglarlo».

## Reglas

- **Nunca** `ddl-auto=update` en producción: puede alterar datos o esquemas de forma no controlada.
- Toda entidad nueva o campo nuevo debe llegar a producción con su `ALTER ... IF NOT EXISTS` aplicado en Supabase **antes o justo después** del deploy, nunca «luego».
- `init.sql` es la referencia obligada: si una migración existe en `init.sql` pero no se ha aplicado en producción, el próximo deploy fallará.
