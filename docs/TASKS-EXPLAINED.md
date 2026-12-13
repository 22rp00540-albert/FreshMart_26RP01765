# FreshMart — Explain each task in your own words

Use this sheet when preparing a demo or oral exam. Fill the “My words” lines after you run each task.

---

## Task 1 — Docker

**What it means:** Put FreshMart into a portable image so every computer runs the same software stack.

**Commands:** `docker build` · `docker run`

**My words:** _______________________________________________

---

## Task 2 — Docker Compose

**What it means:** Describe several containers (web, API, database) in one YAML file and start them as one application.

**Commands:** `docker compose up --build`

**My words:** _______________________________________________

---

## Task 3 — Jenkins declarative build

**What it means:** A `Jenkinsfile` tells Jenkins how to build FreshMart automatically using clear `stage` blocks.

**Look at:** `Jenkinsfile` → stage `Build`

**My words:** _______________________________________________

---

## Task 4 — Automated tests in the pipeline

**What it means:** Unit tests check small logic; integration tests check API wiring. Jenkins fails the job if tests fail.

**Look at:** `backend/tests/` and Jenkins stages `Unit Tests` / `Integration Tests`

**My words:** _______________________________________________

---

## Task 5 — SAST

**What it means:** Static Application Security Testing scans source and dependencies for known risks before release (e.g. `npm audit`).

**Look at:** Jenkins stage `SAST`

**My words:** _______________________________________________

---

## Task 6 — GitHub Actions releases

**What it means:** Pushing a tag like `v1.0.0` runs a workflow that tests the app and creates a GitHub Release.

**Look at:** `.github/workflows/release.yml`

**My words:** _______________________________________________

---

## Task 7 — Jenkins deploy

**What it means:** After a successful pipeline, Jenkins deploys FreshMart to the target system with Compose and checks health.

**Look at:** Jenkins stage `Deploy`

**My words:** _______________________________________________

---

## Task 8 — Minikube / Kubernetes

**What it means:** Run FreshMart as Pods on a local Kubernetes cluster. Services expose the API and web UI.

**Commands:** `.\scripts\deploy-minikube.ps1`

**My words:** _______________________________________________

---

## Task 9 — Helm

**What it means:** Package Kubernetes YAML as a Chart with configurable `values.yaml`, then install/upgrade with one command.

**Commands:** `helm upgrade --install freshmart ./helm/freshmart`

**My words:** _______________________________________________
