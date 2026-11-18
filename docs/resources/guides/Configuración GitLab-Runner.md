---
tags:
  - gitlab
  - gitlab-runner
created: 2026-07-01
---
Primero nos iremos a gitlab le daremos a ajustes, CI/CD, pestaña Runners y pulsaremos en el boton Crear ejecutor del proyecto (Con esto crearemos nuestro propio runner para ejecutar los jobs de nuestro pipeline):
![[Pasted image 20260701082853.png]]

Una vez dentro marcaremos y definiremos la siguientes opciones:
![[Pasted image 20260701083134.png]]

Ahora instalaremos gitlab-runner en local:
```bash
# Instalacion CachyOS
sudo pacman -S gitlab-runner

# Instalacion en ubuntu:
curl -L "https://packages.gitlab.com/install/repositories/runner/gitlab-runner/script.deb.sh" | sudo bash   
sudo apt-get install gitlab-runner   
```

Registraremos el runner de la siguiente manera:
``` bash
sudo gitlab-runner register -n \
  --url "https://gitlab.com/" \
	  --registration-token glrt-rzBdilTMXABjFjFLV-IpLWM6MQpvOjEKcDoxZGtzMDUKdDozCnU6bmJleDMc.01.1o1q959m2 \
  --executor docker \
  --description "Runner DinD Taskboard" \
  --docker-image "docker:24.0.5-cli" \
  --docker-privileged \
  --docker-volumes "/certs/client"

```

Comandos utiles:
```bash
# Reiniciar el servicio
sudo systemctl restart gitlab-runner

# Iniciar servicio
sudo gitlab-runner run

# Estado del runner
gitlab-runner status

```