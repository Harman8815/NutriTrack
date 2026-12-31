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
$pythonActivateScript = Join-Path $backendDirectory '.venv\Scripts\Activate.ps1'
$frontendPort = 3000

if (-not (Test-Path $pythonExecutable) -or -not (Test-Path $pythonActivateScript)) {
    throw 'Python virtual environment was not found at apps\api\.venv.'
}

$portOwners = @(
    Get-NetTCPConnection -LocalPort $frontendPort -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
)

foreach ($listenerProcessId in $portOwners) {
    $process = Get-Process -Id $listenerProcessId -ErrorAction SilentlyContinue
    if ($process) {
        Write-Host "Stopping $($process.ProcessName) (PID $listenerProcessId) using port $frontendPort."
        Stop-Process -Id $listenerProcessId -Force
    }
}

$portCheckDeadline = (Get-Date).AddSeconds(5)
do {
    $portInUse = @(
        Get-NetTCPConnection -LocalPort $frontendPort -State Listen -ErrorAction SilentlyContinue
    ).Count -gt 0
    if ($portInUse) {
        Start-Sleep -Milliseconds 250
    }
} while ($portInUse -and (Get-Date) -lt $portCheckDeadline)

if ($portInUse) {
    throw "Port $frontendPort is still in use. Stop its process and try again."
}

$generateDefaultData = Read-Host 'Generate default demo data after startup? (y/N)'
$seedCommand = ''
if ($generateDefaultData -match '^(y|yes)$') {
    $seedCommand = "python manage.py seed_demo_data; if (`$LASTEXITCODE -ne 0) { exit `$LASTEXITCODE }; "
}

$postgresCommand = "Set-Location -LiteralPath '$projectDirectory'; docker compose --project-directory '$projectDirectory' -f '$composeFile' up postgres"
$backendCommand = "`$ErrorActionPreference = 'Stop'; Set-Location -LiteralPath '$backendDirectory'; . '$pythonActivateScript'; python manage.py migrate; if (`$LASTEXITCODE -eq 0) { $seedCommand python manage.py runserver 0.0.0.0:8000 }"
$frontendCommand = "Set-Location -LiteralPath '$frontendDirectory'; if (-not (Test-Path 'node_modules')) { npm ci }; npm run dev -- --port $frontendPort"

Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $postgresCommand
Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $backendCommand
Start-Process powershell.exe -ArgumentList '-NoExit', '-Command', $frontendCommand

Write-Host ''
Write-Host 'Three terminals are starting:'
Write-Host '  PostgreSQL: localhost:5433'
Write-Host '  Backend:    http://localhost:8000'
Write-Host "  Frontend:   http://localhost:$frontendPort"
