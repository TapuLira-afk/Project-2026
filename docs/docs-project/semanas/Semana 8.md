---
tags:
  - kubernetes
  - minikube
  - deployment
  - service
  - ingress
  - configmap
  - secret
  - persistentvolumeclaim
  - livenessprobe
  - readinessprobe
  - endstagereport
  - prince2
  - dependencias
  - sonarqube
  - documentacion
fecha: 2026-07-01
notas:
---
Aquí tienes los objetivos de la **Semana 8**, perteneciente a la **Fase 2: Docker, arquitectura hexagonal, Testcontainers y CI/CD** del plan extendido a 20 semanas. Esta semana cierra la segunda fase del proyecto.

---

## 🎯 Objetivo 1 – Desplegar la aplicación en Kubernetes local (Minikube)

### ¿Qué debes aprender?
- Cómo crear los manifiestos YAML necesarios para desplegar una aplicación en Kubernetes: **Deployments**, **Services**, **ConfigMaps**, **Secrets**, **Ingress** y **PersistentVolumeClaims**.
- Cómo exponer la aplicación al exterior usando un **Ingress Controller**.
- Cómo configurar **liveness y readiness probes** para que Kubernetes gestione la salud de los pods.

### ¿Qué debes hacer?
1. **Crear los manifiestos YAML** para cada servicio:
   - `backend-deployment.yaml` y `backend-service.yaml` (puerto 8080).
   - `frontend-deployment.yaml` y `frontend-service.yaml` (puerto 80).
   - `postgres-deployment.yaml`, `postgres-service.yaml` (puerto 5432) y `postgres-pvc.yaml` (volumen persistente).
   - `ingress.yaml` para enrutar tráfico a los servicios adecuados.
   - `configmap.yaml` y `secret.yaml` para la configuración del backend (variables de entorno de la base de datos).
2. **Desplegar los recursos** en Minikube:
   - Arrancar Minikube (`minikube start`).
   - Aplicar los manifiestos con `kubectl apply -f k8s/`.
   - Verificar que todos los pods están en estado `Running` con `kubectl get pods`.
3. **Probar la aplicación** accediendo a la URL expuesta por el Ingress (puedes usar `minikube tunnel` o `minikube service`).
4. **Implementar probes**:
   - Añadir `livenessProbe` y `readinessProbe` en el Deployment del backend para que Kubernetes reinicie pods que fallen y no envíe tráfico a pods que aún no estén listos.

---

## 🎯 Objetivo 2 – Completar la documentación de cierre de fase (End Stage Report Fase 2)

### ¿Qué debes hacer?
1. **Crear el End Stage Report de la Fase 2** (`docs/prince2/end-stage-report-2.md`):
   - Resumen de lo realizado (semanas 5 a 8).
   - Comparación con el plan inicial (objetivos cumplidos, productos entregados).
   - Estado del Business Case (¿sigue siendo viable el proyecto?).
   - Riesgos materializados y cómo se gestionaron.
   - Lecciones aprendidas en la fase.
   - Recomendación para continuar a la Fase 3.
2. **Actualizar el Risk Register** con los nuevos riesgos identificados o los que ya no aplican.
3. **Actualizar el Lessons Log** con las lecciones recopiladas durante toda la fase.
4. **Actualizar el Quality Register** para dejar constancia de las comprobaciones finales de la fase.

---

## 🎯 Objetivo 3 – Actualizar dependencias del proyecto y solucionar advertencias de SonarQube (I66)

### ¿Qué debes hacer?
1. **Revisar las dependencias de Maven** en el `pom.xml` y actualizarlas a las últimas versiones estables (Spring Boot, Testcontainers, JaCoCo, MapStruct, etc.).
2. **Revisar las dependencias de npm** en el `package.json` y actualizarlas (Angular, Vitest, Bootstrap, etc.).
3. **Ejecutar SonarLint** (o SonarQube si tienes acceso) para identificar warnings y errores.
4. **Aplicar las correcciones necesarias** (código no utilizado, imports innecesarios, ajustes de permisos, etc.).
5. **Verificar que los tests siguen pasando** tras las actualizaciones.

---

## 🔧 Peticiones de cambio pendientes (opcionales)

- **I14** – Normalizar estados en tabla independiente (sigue pendiente, puedes posponerlo a la Fase 3).
- **I44** – Mejoras visuales con Bootstrap y nuevas funcionalidades (planificado para Semana 11, no es urgente ahora).

---

## 📄 Documentación PRINCE2 asociada

- **End Stage Report Fase 2**: creación del informe de cierre.
- **Risk Register**: revisión y actualización.
- **Lessons Log**: nuevas lecciones de la semana.
- **Daily Log**: registro diario de actividades.
- **Quality Register**: comprobaciones finales de la fase.

---

## ✅ Checklist de la Semana 8

- [x] Manifiestos Kubernetes creados (Deployments, Services, ConfigMaps, Secrets, Ingress, PVC). ✅ 2026-07-03
- [x] Aplicación desplegada en Minikube y funcionando correctamente. ✅ 2026-07-03
- [x] Probes configurados en el backend. ✅ 2026-07-03
- [x] End Stage Report de la Fase 2 completado. ✅ 2026-07-03
- [x] Risk Register y Lessons Log actualizados. ✅ 2026-07-03
- [x] Dependencias de Maven y npm actualizadas (I66). ✅ 2026-07-03
- [x] Advertencias de SonarQube solucionadas. ✅ 2026-07-03
- [x] Quality Register actualizado con las comprobaciones finales. ✅ 2026-07-03
- [x] Daily Log actualizado con las actividades de la semana. ✅ 2026-07-03

---

¿Quieres que te detalle alguno de los objetivos en particular o prefieres empezar con el primero (Kubernetes)?