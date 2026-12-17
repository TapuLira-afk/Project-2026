# Plan v2 — TaskBoard video (~2 min)

Aprobado por el usuario 2026-12-17. Sustituye al video de 76 s. Ejecución: inline (secuencial, contexto completo).

## Timing final (root data-duration = 123)

| Clip | data-start | data-duration | Sale | Contenido |
|---|---|---|---|---|
| split | 0 | 50 | 50 | demo app+terminal (intacto, verificado) |
| feat | 46 | 8.6 | 54.6 | **NUEVO** funcionalidades frontend |
| back | 54.2 | 18.4 | 72.6 | **NUEVO** backend hexagonal + API |
| pipe | 72 | 18.6 | 90.6 | **NUEVO** pipeline GitLab a fondo |
| arch | 90 | 14.6 | 104.6 | arquitectura **corregida: 3 pods/servicio** |
| docs | 104 | 10.6 | 114.6 | **NUEVO** documentación + plan 20 semanas |
| end | 114 | 9 | 123 | cierre (retimed +48) |

Transiciones whoosh: 46.35 (ya), 54.25, 72.05, 90.05, 104.05, 114.05 (mover el de 66.05).

## Cambios por archivo

### video/index.html
1. `data-duration` root 76→123; `<audio id="sfx-bed.wav-0">` duration 76→123.
2. Nuevos whooshes (clips `<audio>` con id estable).
3. **arch**: node3 texto `k3s · 1 pod por servicio` → `k3s · 3 réplicas`, sub `replicas: 3 · Traefik`. Constante `A` 46.4→90.6; claim a ~97–103.2; salida arch 103.4.
4. **Nueva sección #feat** (46–54.6): header "Frontend", mini-board recreado (3 columnas, tarjetas seed), cursor CDK mueve una tarjeta, 6 chips de funcionalidad (drag Angular CDK, modal, historial, gráficos ng2-charts, tema, WCAG AA).
5. **Nueva sección #back** (54.2–72.6): header "Backend", capas hexagonales (dominio→aplicación→infraestructura→Spring Boot 2.7.2/Java 21), lista endpoints (Tasks CRUD, Tags, History, Export, Scalar/OpenAPI), strip ETag: `If-Match "1" √ 200` / `If-Match "0" ▲ 412`.
6. **Nueva sección #pipe** (72–90.6): header "GitLab CI/CD", 6 columnas de stages con jobs reales (build/test/docker/integration/performance/cleanup), métricas reales (#2846288214 · 18 jobs · 18m 25s · advertencia), barrido de progreso, nota kaniko→MinIO.
7. **Nueva sección #docs** (104–114.6): header "Documentación", 4 tarjetas (docs-project 21 archivos/semanas 1–20, prince2 19 docs, resources/guides 22 guías, api-taskboard OpenAPI+Scalar), franja "plan de estudio de 20 semanas · 5 fases".
8. **end**: retimed +48; endMeta incluye "plan de estudio 20 semanas".
9. Nuevas timelines GSAP para feat/back/pipe/docs; ARCH y END renumerados. Determinista: sin Date.now/random/repeat:-1.

### video/generate_audio.py
- `T=76→123.5`; melodía: loop de la frase existente cubriendo toda la duración (determinista, misma semilla/estructura). Regenerar `assets/audio/bed.wav`.

### video/SPEC.md / video/REVIEW.md
- SPEC: añadir sección v2 (escenas nuevas, corrección 3 pods). REVIEW: decisiones de la revisión.

## Verificación (obligatoria)
1. `npx hyperframes check --json --no-cache` → 0 errores (usar ruta del report que imprime el CLI).
2. `npx hyperframes snapshot --at 48,52,57,63,70,75,82,88,93,99,107,111,117,121` → leer frames.
3. `npm run render` → ffprobe (duración ~123 s, h264+aac) + frames del MP4 codificado.
4. Preview background sigue activo para el usuario; no cerrar hasta entregar.

## Fuera de alcance
- No tocar split/demo (verificado), no cambiar paleta/fuentes, no commitear (el usuario no lo pidió).