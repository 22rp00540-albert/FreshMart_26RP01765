// FreshMart — Declarative Jenkins Pipeline
// Tasks 3 (Build), 4 (Tests), 5 (SAST), 7 (Deploy)
// Heavy lifting lives in scripts/ci.sh so shell quoting stays reliable.

pipeline {
  agent any

  environment {
    APP_DIR    = '/freshmart'
    IMAGE_API  = 'freshmart-api'
    IMAGE_WEB  = 'freshmart-web'
    IMAGE_TEST = 'freshmart-api-test'
    BUILD_TAG  = "${env.BUILD_NUMBER}"
  }

  options {
    disableConcurrentBuilds()
  }

  parameters {
    booleanParam(name: 'FORCE_DEPLOY', defaultValue: true, description: 'Deploy with Docker Compose after green pipeline')
  }

  stages {
    stage('Checkout / Workspace') {
      steps {
        echo 'Using FreshMart project workspace...'
        sh 'ls -la /freshmart && docker --version'
      }
    }

    stage('Build') {
      steps {
        echo 'Task 3 - Building Docker images...'
        dir("${APP_DIR}") {
          sh '''
            docker build -t ${IMAGE_API}:${BUILD_TAG} -t ${IMAGE_API}:latest ./backend
            docker build -t ${IMAGE_WEB}:${BUILD_TAG} -t ${IMAGE_WEB}:latest ./frontend
            docker images | grep freshmart || true
          '''
        }
      }
    }

    stage('Unit Tests') {
      steps {
        echo 'Task 4 - Unit tests...'
        dir("${APP_DIR}") {
          sh '''
            docker build --target test -t ${IMAGE_TEST}:${BUILD_TAG} ./backend
            docker run --rm ${IMAGE_TEST}:${BUILD_TAG} npm run test:unit
          '''
        }
      }
    }

    stage('Integration Tests') {
      steps {
        echo 'Task 4 - Integration tests...'
        dir("${APP_DIR}") {
          sh 'docker run --rm ${IMAGE_TEST}:${BUILD_TAG} npm run test:integration'
        }
      }
    }

    stage('SAST') {
      steps {
        echo 'Task 5 - Static Application Security Testing...'
        dir("${APP_DIR}") {
          sh 'bash scripts/sast.sh'
        }
      }
    }

    stage('Deploy') {
      when {
        expression { return params.FORCE_DEPLOY == true }
      }
      steps {
        echo 'Task 7 - Deploying FreshMart with Docker Compose...'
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
      echo "FreshMart pipeline #${BUILD_NUMBER} failed - open the red stage for logs."
    }
    always {
      echo 'Pipeline finished.'
    }
  }
}
