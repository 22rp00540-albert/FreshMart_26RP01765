# FreshMart Supermarket Management System

FreshMart is a supermarket chain in **Kigali** with three branches. This project is a full stack management system plus a complete **DevOps learning path** that maps 1:1 to your assignment tasks.

| Layer | Technology |
| --- | --- |
| Web front end | React + Vite (served by nginx in Docker) |
| REST API | Node.js + Express |
| Database | PostgreSQL 16 |
| Containers | Docker + Docker Compose |
| CI / CD | Jenkins (build, test, SAST, deploy) + GitHub Actions (releases) |
| Orchestration | Kubernetes (Minikube) + Helm |

**Features:** POS · Inventory · Supplier ordering · Customer loyalty · Daily sales reports

---

## Quick start (Tasks 1–2)

```bash
docker compose up --build
```

- Web UI: http://localhost:3080  
- API health: http://localhost:4000/api/health  

Stop with `docker compose down`.

---

## Project map (what to open when you study)

```
FreshMart/
├── backend/                 # REST API + unit/integration tests
│   └── Dockerfile           # Task 1
├── frontend/                # React UI
│   └── Dockerfile           # Task 1
├── docker-compose.yml       # Task 2
├── Jenkinsfile              # Tasks 3, 4, 5, 7
├── .github/workflows/
│   └── release.yml          # Task 6
├── k8s/                     # Task 8 (raw manifests)
├── helm/freshmart/          # Task 9 (Helm chart)
└── scripts/deploy-minikube.ps1
```

---

## Task-by-task guide (study this)

### 1. Build and run FreshMart with Docker

**Idea:** Package the app so it runs the same on every machine.

- `backend/Dockerfile` — multi-stage image: deps → test → runtime  
- `frontend/Dockerfile` — build React, then serve with nginx  

```bash
docker build -t freshmart-api ./backend
docker build -t freshmart-web ./frontend
```

An **image** is the blueprint; a **container** is a running instance of that image.

### 2. Orchestrate with Docker Compose

**Idea:** Start API + DB + Web together with one command and shared networking.

File: `docker-compose.yml`

- `db` waits until healthy before `api` starts  
- `web` proxies `/api` to the `api` service  
- Named volume keeps PostgreSQL data between restarts  

```bash
docker compose up --build
docker compose ps
docker compose logs -f api
```

### 3. Declarative Jenkins pipeline (build stage)

**Idea:** Jenkins Declarative Pipeline (`pipeline { }`) is readable CI-as-code.

File: `Jenkinsfile` → stage **`Build`**

- Builds `freshmart-api` and `freshmart-web` images  
- Tags with `BUILD_NUMBER` and `latest`  

Load this file in Jenkins: *New Item → Pipeline → Pipeline script from SCM*.

### 4. Automate unit and integration tests

**Idea:** Fail the pipeline early if code is broken — before deploy.

In `Jenkinsfile`:

- **Unit Tests** — pure logic (`backend/tests/unit`)  
- **Integration Tests** — HTTP against Express (`backend/tests/integration`)  

Run locally:

```bash
cd backend
npm install
npm run test:unit
npm run test:integration
```

### 5. Integrate SAST (Static Application Security Testing)

**Idea:** Find security issues in code/dependencies **without running attacks**.

In `Jenkinsfile` stage **`SAST`**:

1. `npm audit` — known vulnerable packages  
2. Pattern scan — accidental secrets in source  

SAST ≠ runtime penetration testing. It is static analysis in CI.

### 6. Automate releases with GitHub Actions

**Idea:** Cutting a version tag publishes a GitHub Release after tests pass.

File: `.github/workflows/release.yml`

```bash
git tag v1.0.0
git push origin v1.0.0
```

Or use **Actions → Release FreshMart → Run workflow**.

### 7. Automate deployment with Jenkins

**Idea:** After green build/tests/SAST, deploy to the system automatically.

In `Jenkinsfile` stage **`Deploy`**:

- Runs on `main` / `master` (or with `FORCE_DEPLOY`)  
- `docker compose up -d --build`  
- Health-checks `http://localhost:4000/api/health`  

This reduces manual, error-prone releases and long cashier downtime.

### 8. Deploy to local Kubernetes (Minikube)

**Idea:** Kubernetes schedules containers (Pods), exposes them (Services), and restarts failures.

```powershell
.\scripts\deploy-minikube.ps1
minikube service web -n freshmart
```

Manifests in `k8s/`: Namespace, ConfigMap, Secret, DB, API, Web.

### 9. Package and deploy with Helm

**Idea:** Helm is a package manager for Kubernetes. A **Chart** = templates + values.

Install Helm (Windows): https://helm.sh/docs/intro/install/

```powershell
# Build images into Minikube first (same as Task 8)
minikube docker-env | Invoke-Expression
docker build -t freshmart-api:latest ./backend
docker build -t freshmart-web:latest ./frontend

helm upgrade --install freshmart ./helm/freshmart
kubectl get all -n freshmart
minikube service web -n freshmart
```

Change replicas without editing YAML:

```bash
helm upgrade freshmart ./helm/freshmart --set api.replicas=3
```

---

## API cheat sheet

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness |
| GET | `/api/branches` | Three Kigali branches |
| GET | `/api/products` | Inventory |
| POST | `/api/pos/checkout` | POS sale |
| GET | `/api/customers` | Loyalty members |
| GET/POST | `/api/supplier-orders` | Supplier ordering |
| GET | `/api/reports/daily` | Daily sales by branch |

---

## Why this solves the original problems

| Problem | Solution in this project |
| --- | --- |
| Different behaviour per machine | Docker images (Task 1–2) |
| Manual, slow, error-prone deploys | Jenkins deploy + Compose/K8s (Tasks 7–9) |
| Bugs/security found after release | Tests + SAST in pipeline (Tasks 4–5) |
| Updates interrupt cashiers | Automated, repeatable releases (Tasks 6–7); K8s rolling updates (Tasks 8–9) |

---

## Local development (without Docker)

You still need PostgreSQL running (or use only the `db` service from Compose).

```bash
# Terminal 1 — database only
docker compose up db

# Terminal 2 — API
cd backend
npm install
set DATABASE_URL=postgresql://freshmart:freshmart@localhost:5432/freshmart
npm run dev

# Terminal 3 — UI
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000
