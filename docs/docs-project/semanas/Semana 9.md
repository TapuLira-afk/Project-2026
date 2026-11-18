---
tags:
  - kubernetes
  - gitlabci
  - desplieguecontinuo
  - kubectl
  - contracttesting
  - pact
  - springcloudcontract
  - documentacion
  - prince2
fecha: 2026-07-03
notas:
---
---
Aquí tienes los objetivos de la **Semana 9**, perteneciente a la **Fase 3: Kubernetes, despliegue continuo y pruebas avanzadas** del plan extendido a 20 semanas.

---

## 🎯 Objetivo 1 – Automatizar el despliegue continuo desde GitLab CI a Kubernetes

### ¿Qué debes aprender?
- Cómo configurar un **deploy automático** en GitLab CI/CD para que cada vez que se suba código a la rama principal, se apliquen los manifiestos de Kubernetes.
- Cómo usar `kubectl` dentro de un pipeline de GitLab para conectar con tu clúster (Minikube o cloud).
- Cómo gestionar secretos y variables de entorno en Kubernetes desde GitLab CI.

### ¿Qué debes hacer?
1. **Preparar el clúster**:
   - Asegúrate de que Minikube (o tu clúster) está corriendo y accesible.
   - Verifica que `kubectl` funciona desde tu máquina local.
2. **Configurar el pipeline de GitLab**:
   - Añade un nuevo job `deploy` (o modifica el stage `docker`) en tu `.gitlab‑ci.yml` que:
     - Use una imagen que incluya `kubectl` (por ejemplo, `bitnami/kubectl`).
     - Configure las credenciales del clúster mediante una variable de entorno (`KUBECONFIG` o un secret).
     - Ejecute `kubectl apply -f k8s/` para desplegar los recursos.
3. **Probar el despliegue automático**:
   - Haz un cambio pequeño en el código (por ejemplo, el título de una página) y haz push a `main`.
   - Verifica en GitLab CI que el job `deploy` se ejecuta correctamente.
   - Comprueba en Kubernetes que los nuevos pods se han desplegado con los cambios.

---

## ~~🎯 Objetivo 2 – Migrar a un clúster gestionado (AKS, GKE o EKS) – Opcional~~

### ~~¿Qué debes aprender?~~
- ~~Cómo crear un clúster gestionado en la nube (Azure, Google Cloud o AWS) con capa gratuita.~~
- ~~Cómo conectar tu máquina local y GitLab CI a ese clúster.~~
- ~~Las diferencias entre un clúster local (Minikube) y uno gestionado (load balancers, volúmenes persistentes reales, escalado automático).~~

### ~~¿Qué debes hacer?~~
1. ~~**Crear el clúster** en la plataforma que elijas. Usa siempre las capas gratuitas para no incurrir en costes.~~
2. ~~**Configurar `kubectl`** en tu máquina local para apuntar al nuevo clúster.~~
3. ~~**Adaptar los manifiestos** si es necesario (por ejemplo, cambiar `ClusterIP` por `LoadBalancer` para los Services si quieres exponer la aplicación a Internet).~~
4. ~~**Probar el despliegue** en el nuevo clúster, primero manualmente y luego desde el pipeline.~~

---

## 🎯 Objetivo 3 – Añadir pruebas de contrato (contract testing) entre frontend y backend – Opcional

### ¿Qué debes aprender?
- Qué es el **contract testing** y cómo ayuda a verificar que el frontend y el backend cumplen con el contrato de la API.
- Cómo usar una herramienta como **Pact** o **Spring Cloud Contract** para definir y verificar contratos.

### ¿Qué debes hacer?
1. **Elegir una herramienta** (por ejemplo, Pact para el ecosistema Java/Angular).
2. **Definir un contrato** sencillo para la API de tareas (por ejemplo, la respuesta de `GET /api/tasks` debe contener un array con campos `id`, `title`, `description`, `status`).
3. **Escribir una prueba de contrato** en el lado del backend (producer) que verifique que el endpoint cumple lo acordado.
4. **Escribir una prueba de contrato** en el lado del frontend (consumer) que verifique que el servicio Angular espera exactamente esos campos.
5. **Integrar estas pruebas** en el pipeline de CI/CD (pueden ir en los jobs de test existentes).

---

## 🔧 Peticiones de cambio pendientes

- **I14** – Normalizar estados en tabla independiente (opcional, sigue pendiente).
- **I20** – Pipeline mirror en GitHub Actions (opcional, puedes retomarlo si tienes tiempo).
- **I44** – Mejoras visuales con Bootstrap y nuevas funcionalidades (planificado para Semana 11, no es urgente ahora).
- **I66** – Actualizar dependencias del proyecto y solucionar warnings de SonarQube (ya completado, pero puedes revisar si quedó algo pendiente).

---

## 📄 Documentación PRINCE2 asociada

- **Quality Register**: añade comprobaciones para el despliegue automático (Q73) y las pruebas de contrato (Q74, si las haces).
- **PBS**: marca como completados los puntos correspondientes al despliegue continuo.
- **Daily Log**: registra las actividades diarias.
- **Lessons Log**: refleja lo aprendido sobre despliegue continuo y pruebas de contrato.

---

## ✅ Checklist de la Semana 9

- [x] Job `deploy` en GitLab CI/CD configurado y probado. ✅ 2026-07-07
- [x] Aplicación desplegada automáticamente en Kubernetes tras cada push a `main`. ✅ 2026-07-07
- [x] (Opcional) Pruebas de contrato implementadas y pasando. ✅ 2026-07-13
- [x] Quality Register, Daily Log y Lessons Log actualizados. ✅ 2026-07-13

---

¿Quieres que te detalle cómo configurar el job `deploy` en GitLab CI o prefieres empezar con otro objetivo?
