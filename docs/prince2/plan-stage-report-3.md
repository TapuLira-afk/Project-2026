---
tags: [prince2, stage-plan, fase-3, semana-9]
created: 2026-07-08
---

# Stage Plan – Fase 3: Kubernetes, despliegue continuo, pruebas avanzadas y mejoras visuales

Plan detallado para la tercera fase del proyecto TaskBoard, que abarca las semanas 9 a 12.

## 1. Objetivos de la fase

- Automatizar el despliegue continuo desde GitLab CI/CD a Kubernetes.
- Implementar un flujo **GitOps** con Flux, Helm y Kustomize.
- Migrar el entorno de despliegue a un clúster **k3s** sobre máquina virtual local (entorno realista de producción).
- Incorporar pruebas de rendimiento con k6 o JMeter.
- Mejorar la interfaz de usuario con Bootstrap avanzado (drag & drop, búsqueda, filtros, accesibilidad).
- Añadir pruebas end‑to‑end (E2E) con Cypress o Playwright.
- Implementar caching simple (ETags).
- Mantener la cobertura de pruebas unitarias por encima del 80%.

## 2. Productos a entregar

| Producto | Descripción | Responsable |
|----------|-------------|-------------|
| Pipeline de CI/CD completo | Jobs de setup, build, test, docker y deploy funcionando en GitLab | PM |
| Clúster k3s en VM local | Máquina virtual con Ubuntu Server, k3s instalado y aplicación desplegada | PM |
| Manifiestos Kubernetes actualizados | YAML compatibles con k3s, organizados con Kustomize y sincronizados por Flux | PM |
| Mejoras visuales y funcionales | Drag & drop, búsqueda/filtro, ordenación, accesibilidad | PM |
| Pruebas de rendimiento | Scripts de k6/JMeter ejecutándose contra el clúster | PM |
| Pruebas E2E | Flujo completo automatizado con Cypress o Playwright | PM |
| Caché con ETags | Implementación en el backend y frontend | PM |
| Stage Plan Fase 3 | Este documento | PM |
| End Stage Report Fase 2 | Informe de cierre de la fase anterior | PM |

## 3. Hitos y fechas previstas

| Hito | Fecha prevista | Criterio de aceptación |
|------|---------------|------------------------|
| Pipeline CI/CD con GitOps funcionando | Semana 9 | Push a `main` construye, prueba y despliega automáticamente en Kubernetes |
| Agente de GitLab autenticado y Flux sincronizando | Semana 9 | `flux get kustomizations` muestra `Ready=True` |
| Clúster k3s operativo en VM local | Semana 10 | `kubectl get nodes` muestra el nodo `Ready` y la aplicación es accesible desde el navegador |
| Mejoras visuales y funcionales completadas | Semana 11 | Drag & drop, búsqueda/filtro y accesibilidad probados manualmente |
| Pruebas de rendimiento ejecutadas | Semana 11 | Reporte de k6/JMeter generado sin errores |
| Pruebas E2E pasando | Semana 12 | Flujo completo (crear, mover, eliminar) automatizado y pasando en Cypress/Playwright |
| Documentación de fase actualizada | Semana 12 | Quality Register, Risk Register y Lessons Log al día |

## 4. Riesgos de la fase

| ID | Riesgo | Probabilidad | Impacto | Respuesta |
|----|--------|-------------|---------|-----------|
| R12 | La VM para k3s no tenga recursos suficientes | Media | Alto | Asignar al menos 2 CPUs, 2 GB RAM y 20 GB disco. Monitorizar el uso con `htop` y `kubectl top`. |
| R13 | Conflictos de red entre la VM, Minikube y Docker local | Media | Medio | Usar una red bridge en VirtualBox y mapear los puertos necesarios. Desconectar Minikube mientras se prueba k3s. |
| R14 | Los manifiestos actuales no sean directamente compatibles con k3s | Baja | Medio | k3s es compatible con los manifiestos estándar de Kubernetes. Ajustar solo si hay diferencias en el StorageClass o el Ingress Controller. |
| R15 | Las pruebas E2E no sean estables por la asincronía de la interfaz | Media | Medio | Usar esperas explícitas en Cypress/Playwright y probar en un entorno lo más parecido a producción. |

## 5. Dependencias externas

- **GitLab CI/CD**: disponibilidad del servicio y runners (compartidos o locales).
- **GitLab Container Registry**: acceso autenticado desde el pipeline.
- **Flux**: funcionamiento correcto en el clúster y conectividad con GitLab.
- **Helm**: charts oficiales de GitLab Agent disponibles.
- **k3s**: instalación y funcionamiento en la VM local.

## 6. Recursos

- **Personal:** 1 persona (PM / Developer).
- **Tiempo estimado:** 15‑20 horas semanales durante 4 semanas.
- **Herramientas:** GitLab, Docker, Minikube, VirtualBox, k3s, Cypress/Playwright, k6/JMeter.

## 7. Control y seguimiento

- **Revisión semanal** del progreso respecto a este plan (comparación hitos planificados vs reales).
- **Actualización continua** del Daily Log, Issue Register y Lessons Log.
- **End Stage Report** al finalizar la semana 12 para evaluar el desempeño de la fase y recomendar la continuación a la Fase 4.

---

*Este plan se revisará y ajustará al final de la fase.*