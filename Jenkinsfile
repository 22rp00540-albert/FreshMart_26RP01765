// FreshMart — Declarative Jenkins Pipeline
// Tasks:
//   3. Declarative Jenkins pipeline (build stage)
//   4. Automate unit and integration tests
//   5. Integrate SAST
//   7. Automate deployment with Jenkins
//
// Local demo (with docker-compose.jenkins.yml):
//   Create Pipeline job → Pipeline script from SCM OR paste this file
//   If project is mounted at /freshmart, set:
//     agent { docker { image 'node:20-alpine'; reuseNode true } } is NOT required
//   Prefer: run on "any" agent with Docker socket, dir('/freshmart')

pipeline {
  agent any

  environment {
    APP_NAME   = 'freshmart'
    IMAGE_API  = 'freshmart-api'
    IMAGE_WEB  = 'freshmart-web'
    BUILD_TAG  = "${env.BUILD_NUMBER}"
    // When using docker-compose.jenkins.yml the repo is mounted here
    APP_DIR    = '/freshmart'
  }

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  parameters {
    booleanParam(name: 'FORCE_DEPLOY', defaultValue: true, description: 'Deploy with Docker Compose after green pipeline')
  }

  stages {

    stage('Checkout / Workspace') {
      steps {
        echo 'Using FreshMart project workspace...'
        sh '''
          if [ -d "${APP_DIR}" ]; then
            cd "${APP_DIR}"
          fi
          pwd
          ls -la
        '''
      }
    }

    // ---------- Task 3: Build ----------
    stage('Build') {
      steps {
        echo 'Task 3 — Building Docker images for API and Web...'
        dir("${APP_DIR}") {
          sh '''
            docker build -t ${IMAGE_API}:${BUILD_TAG} -t ${IMAGE_API}:latest ./backend
            docker build -t ${IMAGE_WEB}:${BUILD_TAG} -t ${IMAGE_WEB}:latest ./frontend
            docker images | grep freshmart || true
          '''
        }
      }
    }

    // ---------- Task 4: Tests ----------
    stage('Unit Tests') {
      steps {
        echo 'Task 4 — Unit tests...'
        dir("${APP_DIR}") {
          sh '''
            docker run --rm \
              -v "$PWD/backend:/app" \
              -w /app \
              node:20-alpine \
              sh -c "npm install && npm run test:unit"
          '''
        }
      }
    }

    stage('Integration Tests') {
      steps {
        echo 'Task 4 — Integration tests...'
        dir("${APP_DIR}") {
          sh '''
            docker run --rm \
              -v "$PWD/backend:/app" \
              -w /app \
              node:20-alpine \
              sh -c "npm install && npm run test:integration"
          '''
        }
      }
    }

    // ---------- Task 5: SAST ----------
    stage('SAST') {
      steps {
        echo 'Task 5 — Static Application Security Testing...'
        dir("${APP_DIR}") {
          sh '''
            docker run --rm \
              -v "$PWD/backend:/app" \
              -w /app \
              node:20-alpine \
              sh -c "npm install && npm audit --audit-level=high" || true

            echo "Secret-pattern scan (educational SAST)..."
            grep -RInE "(api[_-]?key\\s*=\\s*['\\\"][^'\\\"]+|BEGIN RSA PRIVATE KEY|AKIA[0-9A-Z]{16})" \
              --include="*.js" --include="*.jsx" --include="*.yml" --include="*.yaml" \
              backend/src frontend/src 2>/dev/null || echo "No high-risk secret patterns found."
          '''
        }
      }
    }

    // ---------- Task 7: Deploy ----------
    stage('Deploy') {
      when {
        expression { return params.FORCE_DEPLOY == true }
      }
      steps {
        echo 'Task 7 — Deploying FreshMart with Docker Compose...'
        dir("${APP_DIR}") {
          sh '''
            docker compose up -d --build
            docker compose ps
            echo "Health check..."
            for i in $(seq 1 40); do
              if curl -fsS http://host.docker.internal:4000/api/health >/dev/null 2>&1 \
                 || curl -fsS http://localhost:4000/api/health >/dev/null 2>&1; then
                echo "API is healthy"
                exit 0
              fi
              sleep 2
            done
            echo "API health check timed out" >&2
            exit 1
          '''
        }
      }
    }
  }

  post {
    success {
      echo "FreshMart pipeline #${BUILD_NUMBER} succeeded (Tasks 3,4,5,7)."
    }
    failure {
      echo "FreshMart pipeline #${BUILD_NUMBER} failed — open the red stage for logs."
    }
    always {
      echo 'Pipeline finished.'
    }
  }
}
