# Task 8 helper — deploy FreshMart to Minikube (Windows-friendly)
# Run from repo root:  .\scripts\deploy-minikube.ps1

$ErrorActionPreference = "Stop"

Write-Host "==> Checking Minikube..."
$minikubeStatus = minikube status 2>&1 | Out-String
if ($minikubeStatus -notmatch "Running") {
  Write-Host "==> Starting Minikube..."
  minikube start --driver=docker
}

Write-Host "==> Building images on Docker Desktop..."
docker build -t freshmart-api:latest ./backend
docker build -t freshmart-web:latest ./frontend

Write-Host "==> Loading images into Minikube (needed on Windows/containerd)..."
minikube image load freshmart-api:latest
minikube image load freshmart-web:latest

Write-Host "==> Applying Kubernetes manifests..."
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/db.yaml
kubectl apply -f k8s/api.yaml
kubectl apply -f k8s/web.yaml

Write-Host "==> Waiting for rollouts..."
kubectl -n freshmart rollout status deployment/freshmart-db --timeout=180s
kubectl -n freshmart rollout status deployment/freshmart-api --timeout=180s
kubectl -n freshmart rollout status deployment/freshmart-web --timeout=180s

Write-Host ""
Write-Host "FreshMart is on Minikube."
Write-Host "Open UI:  minikube service web -n freshmart"
Write-Host "Pods:     kubectl get pods -n freshmart"
