# Local Jenkins agent image with Docker CLI (Tasks 3, 4, 5, 7)
FROM jenkins/jenkins:lts-jdk17

USER root
RUN apt-get update \
  && apt-get install -y --no-install-recommends docker.io curl ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && curl -fsSL https://github.com/docker/compose/releases/download/v2.32.4/docker-compose-linux-x86_64 \
       -o /usr/local/bin/docker-compose \
  && chmod +x /usr/local/bin/docker-compose \
  && ln -sf /usr/local/bin/docker-compose /usr/libexec/docker/cli-plugins/docker-compose || true

# Allow jenkins user to talk to the host Docker socket
RUN groupadd -f docker && usermod -aG docker jenkins

USER jenkins
