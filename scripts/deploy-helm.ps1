# Task 9 helper — package/deploy FreshMart with Helm on Minikube
# Run from repo root:  .\scripts\deploy-helm.ps1

$ErrorActionPreference = "Stop"
$env:Path = "$env:LOCALAPPDATA\Programs\helm;$env:Path"

Write-Host "==> Ensure Minikube is running..."
$minikubeStatus = minikube status 2>&1 | Out-String
if ($minikubeStatus -notmatch "Running") {
  minikube start --driver=docker
}

Write-Host "==> Build + load images..."
docker build -t freshmart-api:latest ./backend
docker build -t freshmart-web:latest ./frontend
minikube image load freshmart-api:latest
minikube image load freshmart-web:latest

Write-Host "==> Helm lint..."
helm lint ./helm/freshmart

Write-Host "==> Helm upgrade --install..."
helm upgrade --install freshmart ./helm/freshmart

Write-Host "==> Wait for pods..."
kubectl -n freshmart rollout status deployment/freshmart-db --timeout=180s
kubectl -n freshmart rollout status deployment/freshmart-api --timeout=180s
kubectl -n freshmart rollout status deployment/freshmart-web --timeout=180s

helm status freshmart -n freshmart
kubectl get all -n freshmart
Write-Host "Open UI: minikube service web -n freshmart"
