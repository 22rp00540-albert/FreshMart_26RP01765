# Jenkins setup notes (Tasks 3, 4, 5, 7)

## Start Jenkins on this machine

```bash
docker compose -f docker-compose.jenkins.yml up -d --build
```

Open: **http://localhost:8081**

The FreshMart project is mounted inside the container at `/freshmart`.

## Create the job (local demo, no Git required)

1. Jenkins → **New Item** → name `freshmart` → **Pipeline** → OK  
2. Under **Pipeline** → Definition: **Pipeline script**  
3. Paste the contents of the root `Jenkinsfile`  
4. Save → **Build with Parameters** → keep `FORCE_DEPLOY` checked → **Build**  

You should see stages: Checkout → **Build** → **Unit Tests** → **Integration Tests** → **SAST** → **Deploy**.

## Stages to explain

| Stage | Task | What happens |
| --- | --- | --- |
| Build | 3 | `docker build` for API and Web |
| Unit Tests | 4 | Node unit tests |
| Integration Tests | 4 | API HTTP tests |
| SAST | 5 | `npm audit` + secret pattern scan |
| Deploy | 7 | `docker compose up -d --build` + health check |

## Optional: Pipeline from GitHub

1. Push this repo to GitHub  
2. Job → Pipeline script from SCM → Git → repo URL → Script Path: `Jenkinsfile`
