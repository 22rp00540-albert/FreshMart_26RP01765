# FreshMart Supermarket Management System

FreshMart is a supermarket management system for a chain with **three branches in Kigali**.  
It provides point of sale (POS), inventory control, supplier ordering, customer loyalty, and daily sales reporting.

The solution uses a **web front end**, a **REST API**, and **PostgreSQL**, with full DevOps automation covering Docker, CI/CD, Kubernetes, and Helm.

## Architecture

| Layer | Technology |
| --- | --- |
| Web front end | React + Vite (nginx in production) |
| REST API | Node.js + Express |
| Database | PostgreSQL 16 |
| Containers | Docker + Docker Compose |
| CI/CD | Jenkins + GitHub Actions |
| Orchestration | Kubernetes (Minikube) + Helm |

## Quick start

```bash
docker compose up --build
```

| Service | URL |
| --- | --- |
| Web UI | http://localhost:3080 |
| API health | http://localhost:4000/api/health |

Stop:

```bash
docker compose down
```

## Assignment tasks covered

| # | Task | Location in this project |
| --- | --- | --- |
| 1 | Build and run with Docker | `backend/Dockerfile`, `frontend/Dockerfile` |
| 2 | Orchestrate with Docker Compose | `docker-compose.yml` |
| 3 | Declarative Jenkins pipeline (build) | `Jenkinsfile` → stage **Build** |
| 4 | Automate unit and integration tests | `backend/tests/`, Jenkins stages **Unit Tests** / **Integration Tests** |
| 5 | Integrate SAST | `Jenkinsfile` → stage **SAST**, `scripts/sast.sh` |
| 6 | Automate releases with GitHub Actions | `.github/workflows/release.yml` |
| 7 | Automate deployment with Jenkins | `Jenkinsfile` → stage **Deploy** |
| 8 | Deploy to Minikube | `k8s/`, `scripts/deploy-minikube.ps1` |
| 9 | Package and deploy with Helm | `helm/freshmart/`, `scripts/deploy-helm.ps1` |

## Project structure

```
FreshMart/
├── backend/                  # REST API + tests
├── frontend/                 # Web UI
├── docker-compose.yml        # Multi-container stack
├── docker-compose.jenkins.yml
├── Jenkinsfile               # CI/CD pipeline (tasks 3, 4, 5, 7)
├── .github/workflows/        # GitHub Actions release (task 6)
├── k8s/                      # Kubernetes manifests (task 8)
├── helm/freshmart/           # Helm chart (task 9)
├── jenkins/                  # Local Jenkins image notes
├── scripts/                  # Minikube / Helm / SAST helpers
└── docs/                     # Extra task notes
```

## How each DevOps task works

### 1. Docker
Build portable images so the app runs the same on every machine:

```bash
docker build -t freshmart-api ./backend
docker build -t freshmart-web ./frontend
```

### 2. Docker Compose
Starts database, API, and web together:

```bash
docker compose up --build
docker compose ps
```

### 3–5 and 7. Jenkins pipeline
File: `Jenkinsfile`

Stages:
1. **Build** — Docker images  
2. **Unit Tests** / **Integration Tests** — automated quality checks  
3. **SAST** — `npm audit` + secret pattern scan  
4. **Deploy** — `docker compose up -d --build` + health check  

Local Jenkins (optional demo):

```bash
docker compose -f docker-compose.jenkins.yml up -d --build
```

Open http://localhost:8081 and run the `freshmart` pipeline job.

### 6. GitHub Actions release
File: `.github/workflows/release.yml`

```bash
git tag v1.0.0
git push origin v1.0.0
```

This runs tests, then creates a GitHub Release.

### 8. Minikube (Kubernetes)

```powershell
.\scripts\deploy-minikube.ps1
minikube service web -n freshmart
```

### 9. Helm

```powershell
.\scripts\deploy-helm.ps1
```

Or:

```bash
helm upgrade --install freshmart ./helm/freshmart
```

## Application features

- **POS** — checkout sales and update stock  
- **Inventory** — view stock across branches  
- **Suppliers** — create and receive supplier orders  
- **Loyalty** — customer points  
- **Reports** — daily sales by branch  

Seed data (branches, products, customers, suppliers) is loaded automatically when the API starts.

## Main API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/branches` | Branches |
| GET | `/api/products` | Inventory |
| POST | `/api/pos/checkout` | POS sale |
| GET | `/api/customers` | Loyalty customers |
| GET/POST | `/api/supplier-orders` | Supplier orders |
| GET | `/api/reports/daily` | Daily sales report |

## Problems addressed

| Original problem | Solution |
| --- | --- |
| Different behaviour on each machine | Docker images and Compose |
| Manual, slow, error-prone deployments | Jenkins automated deploy |
| Defects and vulnerabilities found late | Automated tests + SAST in CI |
| Updates interrupt cashiers | Repeatable releases + Kubernetes/Helm rollouts |

## Extra documentation

- `docs/COMPLETION-CHECKLIST.md` — task verification checklist  
- `docs/TASKS-EXPLAINED.md` — short task explanations  
- `jenkins/README.md` — Jenkins setup notes  
