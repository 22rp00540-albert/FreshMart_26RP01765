# FreshMart — Assignment completion checklist

## Status after verification on this machine

| Task | Files ready | Verified running |
|------|-------------|------------------|
| 1. Docker | Yes | Yes — images built |
| 2. Docker Compose | Yes | Yes — http://localhost:3080 |
| 3. Jenkins build stage | Yes (`Jenkinsfile`) | Jenkins up at http://localhost:8081 — **you click Build once** |
| 4. Tests in pipeline | Yes | Local `npm test` passed; same stages in `Jenkinsfile` |
| 5. SAST | Yes | Stage in `Jenkinsfile` |
| 6. GitHub Actions release | Yes (`.github/workflows/release.yml`) | Needs GitHub remote + tag push |
| 7. Jenkins deploy | Yes | Deploy stage in `Jenkinsfile` |
| 8. Minikube | Yes | Yes — pods Running in namespace `freshmart` |
| 9. Helm | Yes | Yes — release `freshmart-helm` deployed, pods Running |

---

## Files to open for each task

1. `backend/Dockerfile`, `frontend/Dockerfile`  
2. `docker-compose.yml`  
3. `Jenkinsfile` (stage **Build**), `docker-compose.jenkins.yml`, `jenkins/README.md`  
4. `backend/tests/unit/`, `backend/tests/integration/`, Jenkins stages **Unit Tests** / **Integration Tests**  
5. `Jenkinsfile` (stage **SAST**)  
6. `.github/workflows/release.yml`  
7. `Jenkinsfile` (stage **Deploy**)  
8. `k8s/*.yaml`, `scripts/deploy-minikube.ps1`  
9. `helm/freshmart/`, `scripts/deploy-helm.ps1`  

---

## What YOU still do once (to show live demos)

### A) Jenkins pipeline run (Tasks 3, 4, 5, 7)

1. Open http://localhost:8081  
2. New Item → `freshmart` → Pipeline  
3. Paste root `Jenkinsfile` → Save → **Build**  
4. Show green stages: Build, Unit Tests, Integration Tests, SAST, Deploy  

### B) GitHub Actions release (Task 6)

1. Create a GitHub repo and push this project  
2. `git tag v1.0.0` then `git push origin v1.0.0`  
3. Open **Actions** tab → Release FreshMart  

### C) Show Minikube / Helm (Tasks 8–9) — already deployed

```powershell
kubectl get pods -n freshmart
helm list -A
kubectl get pods -n freshmart-helm
minikube service web -n freshmart
```
