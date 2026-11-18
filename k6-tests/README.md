# K6 Performance Tests

Pruebas de rendimiento automatizadas con [Grafana K6](https://grafana.com/docs/k6/latest/) para validar el comportamiento de una API REST bajo diferentes escenarios de carga.

---

## Estructura del proyecto

```text
k6-tests/
├── config/
│   ├── config.js          # Configuración central (URL, umbrales, etapas)
│   └── testUtils.js       # Clase de utilidades (validación, generación de checks, etc.)
├── lib/
│   └── reportGenerator.js # Generador de informes en Markdown, CSV y HTML
├── tests/
│   └── test.js            # Script único de pruebas (smoke, load, stress, spike, soak)
├── target/                # Informes generados (se crea automáticamente)
├── package.json
└── README.md
```

---

## Requisitos

- [K6](https://grafana.com/docs/k6/latest/get-started/installation/) instalado.
- Node.js y npm (para usar los scripts del `package.json` y el generador de informes).
- Acceso a la API bajo prueba (configurable por variable de entorno).

---

## Configuración rápida

La configuración se realiza mediante **variables de entorno**.  
Las principales son:

| Variable       | Descripción                    | Valor por defecto                   |
|----------------|--------------------------------|-------------------------------------|
| `API_URL`      | URL base de la API             | `http://taskboard.local/api`        |
| `TEST_TYPE`    | Tipo de prueba a ejecutar      | `smoke`                             |
| `VUS`          | Número de usuarios virtuales   | Depende del tipo de test (ver tabla)|
| `DURATION_SEC` | Duración total (ej. `30s`, `2m`)| Depende del tipo de test           |

Puedes modificarlos al ejecutar cualquier test (ver ejemplos más abajo).

---

## Tipos de prueba disponibles

| Tipo     | Comando npm         | VUs | Duración | Descripción                               |
|----------|---------------------|-----|----------|-------------------------------------------|
| Smoke    | `npm run test:smoke` | 5   | 30s      | Carga mínima para verificar funcionalidad |
| Load     | `npm run test:load`  | 50  | 2m       | Carga esperada en producción              |
| Stress   | `npm run test:stress`| 200 | 5m       | Punto de ruptura del sistema              |
| Spike    | `npm run test:spike` | 500 | 10s      | Pico repentino de tráfico                 |
| Soak     | `npm run test:soak`  | 30  | 30m      | Resistencia durante largos periodos       |

Todos los tests ejecutan el mismo flujo CRUD (`GET /tasks`, `POST`, `PUT`, `DELETE`).

---

## Ejecución de tests

### Test individual

```bash
npm run test:smoke
npm run test:load
npm run test:stress
npm run test:spike
npm run test:soak
```

### Todos los tests secuencialmente

```bash
npm run test:all
```

### Sobrescribir variables de entorno

```bash
npm run test:load -- -e VUS=100 -e DURATION_SEC=10m -e API_URL='http://miapi.com/api'
```

---

## Informes

Al finalizar cada test se generan automáticamente tres archivos en la carpeta `target/`:

- `report_<tipo>_<fecha>.md` → Markdown
- `report_<tipo>_<fecha>.csv` → CSV
- `report_<tipo>_<fecha>.html` → HTML (abrir en navegador)

Los informes incluyen:

- Métricas clave (duración, VUs, tasa de fallos, checks exitosos).
- Tablas de tiempos de respuesta (promedio, P95, P99, máximo).
- Datos transferidos.
- Umbrales y su cumplimiento.

La carpeta `target/` se crea automáticamente al ejecutar los tests (gracias a los scripts de npm).  
Puedes limpiar los informes antiguos con:

```bash
npm run clean
```

---

## Ejemplo de salida

```bash
  Smoke Test  
running (0m31.4s), 00/10 VUs, 67 complete and 0 interrupted iterations
✓ checks...................: rate>0.95 ✓
✓ http_req_duration........: p(95)<200 ✓
✓ http_req_failed..........: rate<0.01 ✓
```

---

## Tecnologías utilizadas

- [K6](https://grafana.com/docs/k6/latest/) – Motor de pruebas de rendimiento.
- JavaScript (ES6) – Lenguaje de scripting.
- HTML/CSS – Informes visuales.
- npm – Gestión de dependencias y scripts.

---