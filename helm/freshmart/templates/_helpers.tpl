{{- define "freshmart.name" -}}
freshmart
{{- end -}}

{{- define "freshmart.fullname" -}}
{{ .Release.Name }}
{{- end -}}

{{- define "freshmart.labels" -}}
app.kubernetes.io/name: {{ include "freshmart.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}
