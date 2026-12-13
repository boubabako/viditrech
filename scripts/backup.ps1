$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$backupDir = Join-Path $root 'backups'
$uploadsDir = Join-Path $root 'public\uploads'
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$target = Join-Path $backupDir $timestamp

if (-not $env:DATABASE_URL) {
  $envFile = Join-Path $root '.env'
  if (Test-Path $envFile) {
    $line = Get-Content $envFile | Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } | Select-Object -First 1
    if ($line) {
      $env:DATABASE_URL = ($line -replace '^\s*DATABASE_URL\s*=\s*', '').Trim('"', "'")
    }
  }
}
if (-not $env:DATABASE_URL) {
  throw 'DATABASE_URL est requis pour sauvegarder PostgreSQL.'
}

$pgDump = $null
$pgDumpCommand = Get-Command pg_dump -ErrorAction SilentlyContinue
if ($pgDumpCommand) {
  $pgDump = $pgDumpCommand.Source
}
if (-not $pgDump) {
  $pgDump = Get-ChildItem 'C:\Program Files\PostgreSQL\*\bin\pg_dump.exe' -ErrorAction SilentlyContinue |
    Sort-Object FullName -Descending |
    Select-Object -First 1 -ExpandProperty FullName
}
if (-not $pgDump) {
  throw 'pg_dump est introuvable. Installez les outils PostgreSQL ou ajoutez-les au PATH.'
}

New-Item -ItemType Directory -Force -Path $target | Out-Null
$databaseFile = Join-Path $target 'database.sql'
$databaseUrl = $env:DATABASE_URL -replace '([?&])schema=[^&]*&?', '$1'
$databaseUrl = $databaseUrl -replace '\?&', '?'
$databaseUrl = $databaseUrl.TrimEnd('?', '&')
& $pgDump --dbname "$databaseUrl" --file "$databaseFile"
if ($LASTEXITCODE -ne 0) {
  throw "pg_dump a échoué avec le code $LASTEXITCODE."
}

if (Test-Path $uploadsDir) {
  Compress-Archive -Path (Join-Path $uploadsDir '*') -DestinationPath (Join-Path $target 'images.zip') -Force
}

Write-Output "Sauvegarde créée dans $target"
