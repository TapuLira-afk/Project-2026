---
tags:
  - k3s
  - maquina-virtual
  - ubuntu-server
  - kubernetes
  - ingress-nginx
  - kustomize
  - despliegue-continuo
  - gitlab-ci
  - pruebas-rendimiento
  - k6
  - jmeter
  - contract-testing
  - pact
  - documentacion
  - prince2
fecha: 2026-07-13
notas:
---
---
## 🎯 Objetivo 1 – Migrar el despliegue a un clúster k3s en máquina virtual local

### ¿Qué debes aprender?
- Cómo crear y configurar una máquina virtual con **VirtualBox**.
- Instalar un sistema operativo servidor (**Ubuntu Server 22.04 LTS**) sin interfaz gráfica.
- Configurar red (IP estática, SSH) en un entorno servidor.
- Instalar **k3s**, una distribución ligera de Kubernetes, y gestionar un clúster desde cero.
- Migrar manifiestos de Kubernetes existentes a un nuevo clúster.
- Configurar un Ingress Controller (NGINX) en k3s.
- Probar el despliegue automático desde GitLab CI/CD contra el nuevo clúster.

### ¿Qué debes hacer?

#### Día 1 – Crear la máquina virtual e instalar Ubuntu Server
1. Descargar e instalar **VirtualBox** (o usar `virt-manager` si prefieres).
2. Crear una VM con al menos:
   - 2 CPUs
   - 2 GB de RAM
   - 20 GB de disco
   - Red en modo **bridge** (para que la VM tenga su propia IP en tu red local)
3. Descargar la ISO de **Ubuntu Server 22.04 LTS**.
4. Instalar Ubuntu Server en la VM (modo texto, sin entorno gráfico).
5. Durante la instalación, configurar:
   - **IP estática** (por ejemplo, `192.168.1.100/24`)
   - **Servidor OpenSSH** (para acceder remotamente)
6. Actualizar el sistema:
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

#### Día 2 – Instalar k3s y configurar el clúster
1. Conectarte por SSH a la VM desde tu máquina local.
2. Instalar k3s con el comando oficial (sin necesidad de descargar nada manualmente):
   ```bash
   curl -sfL https://get.k3s.io | sh -
   ```
3. Verificar que el clúster funciona:
   ```bash
   sudo kubectl get nodes
   ```
4. Copiar el archivo `kubeconfig` a tu máquina local para usar `kubectl` sin estar dentro de la VM:
   ```bash
   sudo cat /etc/rancher/k3s/k3s.yaml > ~/.kube/config
   ```
   Luego editar el archivo y cambiar `127.0.0.1` por la IP de la VM.
5. Verificar que puedes acceder al clúster desde tu máquina local:
   ```bash
   kubectl get nodes
   ```

#### Día 3 – Instalar NGINX Ingress Controller y aplicar los manifiestos
1. Instalar el NGINX Ingress Controller en k3s (k3s trae Traefik por defecto, pero tú ya tienes configurado NGINX en tus manifiestos):
   ```bash
   kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/baremetal/deploy.yaml
   ```
2. Verificar que el Ingress Controller está corriendo:
   ```bash
   kubectl get pods -n ingress-nginx
   ```
3. Aplicar los manifiestos de tu proyecto (carpeta `k8s/`) usando Kustomize:
   ```bash
   kustomize build k8s/ | kubectl apply -f -
   ```
4. Verificar que todos los pods están en estado `Running`:
   ```bash
   kubectl get pods
   ```
5. Probar que la aplicación responde desde el navegador usando la IP de la VM (o configurando `/etc/hosts` con `taskboard.local`).

#### Día 4 – Probar el despliegue automático desde GitLab CI/CD
1. Ajustar los manifiestos si es necesario (por ejemplo, `imagePullPolicy`, volúmenes de PostgreSQL, Ingress).
2. Probar el pipeline de GitLab CI/CD: hacer un cambio, pushear a `main` y ver cómo se construye la imagen y se despliega automáticamente en k3s.
3. Verificar que la aplicación responde desde el navegador usando la IP de la VM.

---

## 🎯 Objetivo 2 – Pruebas de rendimiento con k6 o JMeter (opcional)

### ¿Qué debes aprender?
- Cómo ejecutar pruebas de rendimiento contra una API REST usando **k6** o **JMeter**.
- Cómo interpretar los resultados (percentiles, peticiones por segundo, latencia).
- Cómo integrar estas pruebas en un pipeline de CI/CD (opcional).

### ¿Qué debes hacer?
1. Instalar k6 (recomendado por simplicidad) o JMeter en tu máquina local.
2. Escribir un script básico que simule carga contra tu API (por ejemplo, GET y POST a `/api/tasks`).
3. Ejecutar las pruebas contra tu clúster k3s.
4. Analizar los resultados y documentarlos en el Quality Register.
5. (Opcional) Añadir un job en el pipeline de GitLab CI/CD para ejecutar las pruebas de rendimiento automáticamente.

---

## 🎯 Objetivo 3 – Pruebas de contrato (si quedaron pendientes de la Semana 9)

Si no terminaste de integrar las verificaciones de contrato de Pact en el pipeline, este es un buen momento para hacerlo:
1. Añadir el stage `pact-verify` en el `.gitlab-ci.yml` para el backend (Spring Boot).
2. Añadir el stage `pact-publish` para el frontend (Angular).
3. Verificar que ambos stages se ejecutan correctamente en el pipeline.

---

## 🔧 Peticiones de cambio pendientes

| ID | Descripción | Estado |
|----|-------------|--------|
| **I14** | Normalizar estados en tabla independiente | Pendiente |
| **I20** | Pipeline mirror en GitHub Actions | Pendiente |
| **I44** | Mejoras visuales con Bootstrap y nuevas funcionalidades | Planificado para Semana 11 |
| **I133** | Sustituir migración a cloud por clúster k3s en VM local | En curso (Semana 10) |

---

## 📄 Documentación PRINCE2 asociada

- **Quality Register**: añade comprobaciones para la VM (Q103), la instalación de k3s (Q104), el despliegue en k3s (Q105) y las pruebas de rendimiento (Q116‑Q117 si las haces).
- **PBS**: marca como completados los puntos correspondientes a la migración a k3s.
- **Daily Log**: registra las actividades diarias.
- **Lessons Log**: refleja lo aprendido sobre k3s, la instalación desde cero y la migración del clúster.

---

## ✅ Checklist de la Semana 10

- [x] Máquina virtual con Ubuntu Server creada y accesible por SSH.
- [x] k3s instalado y clúster funcionando (`kubectl get nodes` muestra el nodo `Ready`).
- [x] NGINX Ingress Controller instalado en k3s.
- [x] Manifiestos aplicados con Kustomize y todos los pods en `Running`.
- [x] Aplicación accesible desde el navegador usando la IP de la VM.
- [x] Pipeline de CI/CD probado contra el nuevo clúster.
- [x] (Opcional) Pruebas de rendimiento con k6 ejecutadas y documentadas.
- [x] Quality Register, Daily Log y Lessons Log actualizados.

---
