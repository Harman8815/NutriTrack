$ErrorActionPreference = 'Stop'

$projectDirectory = $PSScriptRoot
$composeFile = Join-Path $projectDirectory 'docker-compose.yml'
$envFile = Join-Path $projectDirectory '.env'
$envExampleFile = Join-Path $projectDirectory '.env.example'

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Docker was not found. Install Docker Desktop and try again.'
}

docker info *> $null
if ($LASTEXITCODE -ne 0) {
    throw 'Docker is not running. Start Docker Desktop and try again.'
}

if (-not (Test-Path $envFile)) {
    if (-not (Test-Path $envExampleFile)) {
        throw 'Neither .env nor .env.example was found in the project directory.'
    }

    Copy-Item $envExampleFile $envFile
    Write-Host 'Created .env from .env.example.'
}

Get-Content $envFile | ForEach-Object {
    if ($_ -match '^([^#][^=]*)=(.*)$') {
        Set-Item -Path "Env:$($Matches[1].Trim())" -Value $Matches[2].Trim()
    }
}

$backendDirectory = Join-Path $projectDirectory 'apps\api'
$frontendDirectory = Join-Path $projectDirectory 'apps\web'
$pythonExecutable = Join-Path $backendDirectory '.venv\Scripts\python.exe'

if (-not (Test-Path $pythonExecutable)) {
    throw 'Python virtual environment was not found at apps\api\.venv.'
}

$generateDefaultData = Read-Host 'Generate default demo data after startup? (y/N)'
$seedCommand = ''
if ($generateDefaultData -match '^(y|yes)$') {
    $seedCommand = "& '$pythonExecutable' manage.py seed_demo_data; if (`$LASTEXITCODE -ne 0) { exit `$LASTEXITCODE }; "
}

$postgresCommand = "Set-Location -LiteralPath '$projectDirectory'; docker compose --project-directory '$projectDirectory' -f '$composeFile' up postgres"
$backendCommand = "Set-Location -LiteralPath '$backendDirectory'; & '$pythonExecutable' manage.py migrate; if (`$LASTEXITCODE -eq 0) { $seedCommand& '$pythonExecutable' manage.py runserver 0.0.0.0:8000 }"
$frontendCommand = "Set-Location -LiteralPath '$frontendDirectory'; if (-not (Test-Path 'node_modules')) { npm ci }; npm run dev"

Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $postgresCommand
Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $backendCommand
Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $frontendCommand

Write-Host ''
Write-Host 'Three terminals are starting:'
Write-Host '  PostgreSQL: localhost:5433'
Write-Host '  Backend:    http://localhost:8000'
Write-Host '  Frontend:   http://localhost:3000'
