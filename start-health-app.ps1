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

$composeArgs = @('--project-directory', $projectDirectory, '-f', $composeFile)
docker compose @composeArgs up --build -d
if ($LASTEXITCODE -ne 0) {
    throw 'Docker Compose failed to start the application.'
}

docker compose @composeArgs run --rm backend python manage.py migrate
if ($LASTEXITCODE -ne 0) {
    throw 'Database migrations failed.'
}

$generateDefaultData = Read-Host 'Generate default demo data? (y/N)'
if ($generateDefaultData -match '^(y|yes)$') {
    docker compose @composeArgs run --rm backend python manage.py seed_demo_data
    if ($LASTEXITCODE -ne 0) {
        throw 'Default demo data generation failed.'
    }
}

docker compose @composeArgs ps
Write-Host ''
Write-Host 'Health App is starting:'
Write-Host '  Frontend: http://localhost:3000'
Write-Host '  Backend:  http://localhost:8000'
Write-Host '  Postgres: localhost:5432'