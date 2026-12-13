// Seeded Pipeline job definition (optional manual paste in Jenkins)
// Or create Pipeline job → "Pipeline script from SCM" pointing at this repo.
// For local demo without Git: Pipeline script → paste Jenkinsfile contents
// and set the job to run in /freshmart

pipelineJob('freshmart') {
  definition {
    cps {
      script(readFileFromWorkspace('Jenkinsfile'))
      sandbox()
    }
  }
}
