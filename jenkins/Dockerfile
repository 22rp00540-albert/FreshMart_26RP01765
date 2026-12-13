# Local Jenkins image with Docker CLI (Tasks 3, 4, 5, 7)
FROM jenkins/jenkins:lts-jdk17

USER root

# On Debian Trixie, the client is package "docker-cli" (not only docker.io).
# It talks to the host engine via /var/run/docker.sock.
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
       ca-certificates \
       curl \
       docker-cli \
       docker-compose \
       docker-buildx \
  && rm -rf /var/lib/apt/lists/* \
  && docker --version \
  && (docker compose version || docker-compose version)

# Keep root for local student demo so docker.sock permissions are simple
# (docker-compose.jenkins.yml also sets user: root)
USER root
