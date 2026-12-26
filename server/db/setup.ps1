# Cria o usuário e o banco do TromboneGuide no PostgreSQL local.
# Rode UMA vez, na pasta server:   .\db\setup.ps1
# Ele pede a senha do usuário "postgres" (a que você definiu ao instalar o PostgreSQL).
# A senha do usuário do app vem do arquivo server\.env (DATABASE_URL).

$ErrorActionPreference = 'Stop'
$envFile = Join-Path $PSScriptRoot '..\.env'
if (-not (Test-Path $envFile)) { throw "Arquivo server\.env não encontrado. Copie .env.example para .env." }

$url = (Get-Content $envFile | Where-Object { $_ -match '^DATABASE_URL=' }) -replace '^DATABASE_URL=', ''
if ($url -notmatch '^postgres(ql)?://([^:]+):([^@]+)@[^/]+/(.+)$') { throw "DATABASE_URL inválida em server\.env" }
$appUser = $Matches[2]; $appPass = $Matches[3]; $appDb = $Matches[4]

$psql = Get-ChildItem 'C:\Program Files\PostgreSQL\*\bin\psql.exe' | Sort-Object FullName -Descending | Select-Object -First 1
if (-not $psql) { throw "psql.exe não encontrado em C:\Program Files\PostgreSQL" }

$sql = @"
SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'appuser', :'apppass')
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'appuser') \gexec
SELECT format('ALTER ROLE %I PASSWORD %L', :'appuser', :'apppass') \gexec
SELECT format('CREATE DATABASE %I OWNER %I ENCODING ''UTF8''', :'appdb', :'appuser')
 WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'appdb') \gexec
"@

Write-Host "Conectando como postgres (digite a senha do postgres quando pedir)..."
$sql | & $psql.FullName -U postgres -h localhost -d postgres -v ON_ERROR_STOP=1 `
  -v "appuser=$appUser" -v "apppass=$appPass" -v "appdb=$appDb" -q
if ($LASTEXITCODE -ne 0) { throw "Falhou (código $LASTEXITCODE)." }
Write-Host "Pronto: usuário '$appUser' e banco '$appDb' criados." -ForegroundColor Green
