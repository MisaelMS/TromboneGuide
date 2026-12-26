# Para quando você NÃO lembra a senha do usuário "postgres".
# Rode no PowerShell COMO ADMINISTRADOR, na pasta server:
#   powershell -ExecutionPolicy Bypass -File .\db\reset-postgres-password.ps1
#
# O que ele faz:
#  1. Pede uma senha nova para o "postgres" (você digita; ela não aparece na tela).
#  2. Guarda uma cópia do pg_hba.conf e libera, só para este computador
#     (127.0.0.1 / ::1), a entrada sem senha. Reinicia o PostgreSQL.
#  3. Troca a senha do "postgres" e cria o usuário e o banco do TromboneGuide
#     (dados do server\.env).
#  4. SEMPRE devolve o pg_hba.conf original e reinicia de novo, mesmo se der erro.
# A entrada sem senha fica aberta só durante esses poucos segundos.

$ErrorActionPreference = 'Stop'

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).
  IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) { throw 'Abra o PowerShell como administrador (botão direito > Executar como administrador).' }

# --- onde está o PostgreSQL ---
$inst = Get-ItemProperty 'HKLM:\SOFTWARE\PostgreSQL\Installations\*' | Sort-Object 'Service ID' -Descending | Select-Object -First 1
if (-not $inst) { throw 'Instalação do PostgreSQL não encontrada no registro.' }
$service = $inst.'Service ID'
$baseDir = $inst.'Base Directory'
$dataDir = $inst.'Data Directory'
$psql = Join-Path $baseDir 'bin\psql.exe'
$pgIsReady = Join-Path $baseDir 'bin\pg_isready.exe'
$hba = Join-Path $dataDir 'pg_hba.conf'
$backup = "$hba.bak-tromboneguide"
Write-Host "PostgreSQL: $baseDir (serviço $service)"

# --- dados do app (server\.env) ---
$envFile = Join-Path $PSScriptRoot '..\.env'
if (-not (Test-Path $envFile)) { throw 'Arquivo server\.env não encontrado.' }
$url = (Get-Content $envFile | Where-Object { $_ -match '^DATABASE_URL=' }) -replace '^DATABASE_URL=', ''
if ($url -notmatch '^postgres(ql)?://([^:]+):([^@]+)@[^/]+/(.+)$') { throw 'DATABASE_URL inválida em server\.env' }
$appUser = $Matches[2]; $appPass = $Matches[3]; $appDb = $Matches[4]

# --- senha nova do postgres ---
function Read-Plain([string]$prompt) {
  $secure = Read-Host $prompt -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}
$newPass = Read-Plain 'Nova senha para o usuário postgres'
if ($newPass.Length -lt 6) { throw 'Use pelo menos 6 caracteres.' }
if ($newPass -ne (Read-Plain 'Repita a senha')) { throw 'As senhas não conferem.' }

function Wait-Postgres {
  for ($i = 0; $i -lt 30; $i++) {
    & $pgIsReady -h localhost -q
    if ($LASTEXITCODE -eq 0) { return }
    Start-Sleep -Seconds 1
  }
  throw 'O PostgreSQL não voltou a responder.'
}

$sql = @"
SELECT format('ALTER ROLE postgres PASSWORD %L', :'newpass') \gexec
SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'appuser', :'apppass')
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'appuser') \gexec
SELECT format('ALTER ROLE %I PASSWORD %L', :'appuser', :'apppass') \gexec
SELECT format('CREATE DATABASE %I OWNER %I ENCODING ''UTF8''', :'appdb', :'appuser')
 WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'appdb') \gexec
"@

Copy-Item $hba $backup -Force
try {
  @(
    '# TEMPORÁRIO (reset-postgres-password.ps1): o original volta em instantes.'
    'host all all 127.0.0.1/32 trust'
    'host all all ::1/128 trust'
  ) | Set-Content $hba -Encoding ascii
  Restart-Service $service
  Wait-Postgres

  $sql | & $psql -U postgres -h localhost -d postgres -v ON_ERROR_STOP=1 -q `
    -v "newpass=$newPass" -v "appuser=$appUser" -v "apppass=$appPass" -v "appdb=$appDb"
  if ($LASTEXITCODE -ne 0) { throw "psql falhou (código $LASTEXITCODE)." }
}
finally {
  Copy-Item $backup $hba -Force
  Remove-Item $backup -Force
  Restart-Service $service
  Wait-Postgres
  Write-Host 'pg_hba.conf original restaurado; o PostgreSQL voltou a exigir senha.'
}

Write-Host "Pronto: senha do postgres trocada; usuário '$appUser' e banco '$appDb' criados." -ForegroundColor Green
Write-Host 'Guarde a senha nova do postgres num lugar seguro (ex.: gerenciador de senhas).'
