$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$reportDir = Join-Path $projectRoot "k6-report"
$reportPath = Join-Path $reportDir "scrum-5-api-performance.html"
$scriptPath = Join-Path $projectRoot "test\performance\api\scrum-5-api-performance.k6.js"

New-Item -ItemType Directory -Force -Path $reportDir | Out-Null

if (-not $env:API_BASE_URL) {
  $env:API_BASE_URL = "http://localhost:8080/api"
}

$env:K6_WEB_DASHBOARD = "true"
$env:K6_WEB_DASHBOARD_EXPORT = $reportPath

k6 run $scriptPath
