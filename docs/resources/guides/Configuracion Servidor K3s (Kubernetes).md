## Servidor ssh:
```bash
sudo apt install openssh-server
sudo systemctl enable --now ssh
sudo ufw allow OpenSSH
sudo ufw allow ssh
sudo ufw allow 22/tcp
```

## Crear usuario con permisos root
```bash
sudo adduser lira
sudo usermod -aG sudo lira
sudo chown -R lira:root /home/Llira/
```

## Servidor k3s
```bash
curl -sfL https://get.k3s.io | sh -

mkdir -p ~/.kube
sudo cp /etc/rancher/k3s/k3s.yaml ~/.kube/config
sudo chown $(id -u):$(id -g) ~/.kube/config
chmod 600 ~/.kube/config
# Si no funciona
echo 'export KUBECONFIG=~/.kube/config' >> ~/.bashrc  

sudo ufw allow 6443/tcp   # API de Kubernetes
sudo ufw allow 8472/udp   # Flannel (red)
sudo ufw allow 10250/tcp  # Kubelet
```

## Gitlab Runner

### Runner en Gitlab
```bash
curl -L "https://packages.gitlab.com/install/repositories/runner/gitlab-runner/script.deb.sh" | sudo bash   
sudo apt-get install gitlab-runner 

sudo apt update
sudo apt install -y docker.io
systemctl enable --now docker

gitlab-runner register \
  --non-interactive \
  --url "https://gitlab.com/" \
  --token TOKEN \
  --executor "docker" \
  --docker-image "alpine:latest" \
  --description "k3s-runner"     
  
systemctl enable gitlab-runner
systemctl start gitlab-runner
```

### Runner en local
```yaml
#values.yaml
gitlabUrl: https://gitlab.com/

rbac:
  create: false

serviceAccount:
  create: false
  name: taskboard-sa

runners:
  secret: gitlab-runner-secret   
  executor: kubernetes

  config: |
    concurrent = 4
    check_interval = 5
    shutdown_timeout = 0

    [[runners]]
      name = "k3s-runner"
      request_concurrency = 4
      maximum_timeout = 3600
      executor = "kubernetes"

      [runners.kubernetes]
        namespace = "default"
        image = "alpine:latest"
        privileged = false
        pull_policy = "if-not-present"

        # Equivale a extra_hosts del docker executor
        [[runners.kubernetes.host_aliases]]
          ip = "192.168.1.14"
          hostnames = ["taskboard.local"]

        # Recursos que tendrá cada pod de job
        cpu_request = "200m"
        cpu_limit   = "2"
        memory_request = "256Mi"
        memory_limit   = "2Gi"
        ephemeral_storage_request = "1Gi"
        ephemeral_storage_limit   = "5Gi"
        cleanup_grace_period_seconds = 0
        pod_termination_grace_period_seconds = 0

      [runners.cache]
        Type = "s3"
        Path = "gitlab-runner"
        Shared = true
        MaxUploadedArchiveSize = 0

        [runners.cache.s3]
          ServerAddress = "192.168.1.14:30900"
          BucketName = "gitlab-cache"
          BucketLocation = "us-east-1"
          Insecure = true
          AuthenticationType = "access-key"
          AccessKey = "admin"
          SecretKey = "minio123456"

```

### gitlab-runner-role.yaml
```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: gitlab-runner-role
  namespace: default
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/exec", "pods/attach", "pods/log"]
    verbs: ["get", "list", "watch", "create", "delete", "update", "patch"]
  - apiGroups: [""]
    resources: ["secrets", "configmaps"]
    verbs: ["get", "list", "watch", "create", "delete", "update", "patch"]
  - apiGroups: [""]
    resources: ["services"]
    verbs: ["get", "list", "watch", "create", "update", "patch"]
  - apiGroups: [""]
    resources: ["serviceaccounts"]
    verbs: ["get", "list"]
  - apiGroups: [""]
    resources: ["events"]
    verbs: ["list", "watch"]

```
### gitlab-runner-rolebinding.yaml
```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: gitlab-runner-rolebinding
  namespace: default
subjects:
  - kind: ServiceAccount
    name: taskboard-sa
    namespace: default
roleRef:
  kind: Role
  name: gitlab-runner-role
  apiGroup: rbac.authorization.k8s.io

```

```bash
helm repo add gitlab https://charts.gitlab.io/
helm repo update

kubectl -n default create secret generic gitlab-runner-secret \
  --from-literal=runner-registration-token="" \
  --from-literal=runner-token="TOKEN"
  
helm upgrade --install gitlab-runner gitlab/gitlab-runner \
  --namespace default \
  -f values.yaml
  
nano k8/gitlab-runner-role.yaml
nano k8/gitlab-runner-rolebinding.yaml

nano k8/kustomization.yaml 
	apiVersion: kustomize.config.k8s.io/v1beta1  
	kind: Kustomization  
	images:  
	 - name: registry.gitlab.com/tapulira-afk/project-2026/backend  
	   newTag: latest  
	 - name: registry.gitlab.com/tapulira-afk/project-2026/frontend  
	   newTag: latest  
	# Orden recomendado (basado en tu script)  
	resources:  
	 - sa.yaml  
	 - role.yaml  
	 - role-binding.yaml  
	 - role-binding-agent.yaml  
	 - gitlab-runner-role.yaml  <-
	 - gitlab-runner-rolebinding.yaml  <-
	...
```

## Instalación de Flux CLI y Bootstrap con GitLab
```bash
curl -s https://fluxcd.io/install.sh | sudo bash
export GITLAB_TOKEN=glpat-DBs5atYrN79Ow2YY2nc9cmM6MQpvOjEKdTpwNW03bA8.01.1705dbnxe

flux bootstrap gitlab \  
 --deploy-token-auth \  
 --owner=TapuLira-afk \  
 --repository=Project-2026 \  
 --branch=main \  
 --path=k8s \  
 --personal
 
kubectl create secret docker-registry regcred \
  --docker-server=registry.gitlab.com \
  --docker-username=TapuLira-afk \
  --docker-password=TOKEN \
  --docker-email=tapulira21@gmail.com 
  
kubectl patch sa default -p '{"imagePullSecrets": [{"name": "regcred"}]}'
 
flux reconcile kustomization flux-system -n flux-system
```

## Sealed secret postgress
```bash
#Esto crea el controlador en el namespace `kube-system`. **Ojo**: con este método, el servicio se llamará `sealed-secrets` (sin `-controller`), por lo que tendrás que pasarle flags extra a `kubeseal`:

kubectl apply -f https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.38.1/controller.yaml

export SEALED_SECRETS_CONTROLLER_NAME=sealed-secrets-controller
export SEALED_SECRETS_CONTROLLER_NAMESPACE=kube-system
sed -i 's/SEALED_SECRETS_CONTROLLER_NAME=sealed-secrets$/SEALED_SECRETS_CONTROLLER_NAME=sealed-secrets-controller/' ~/.bashrc
source ~/.bashrc

curl -OL "https://github.com/bitnami/sealed-secrets/releases/download/v0.38.1/kubeseal-0.38.1-linux-amd64.tar.gz"  
 tar -xvzf kubeseal-0.38.1-linux-amd64.tar.gz kubeseal  
 sudo install -m 755 kubeseal /usr/local/bin/kubeseal
```

