# Sends a JavaScript-only change to phones that already have the app (no reinstall).
# Run from the app folder:   .\scripts\update.ps1 "What changed"
# Native changes (a new expo-* module, app.json plugins, version bump) need a new APK instead:
#   npx eas-cli build --platform android --profile preview
param([Parameter(Mandatory = $true)][string]$Message)

$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

# 1) Load app/.env into this window, because EAS Update does not read eas.json's build env.
if (-not (Test-Path '.env')) { throw 'app\.env is missing. Copy .env.example to .env and fill in the Supabase URL and publishable key.' }
Get-Content '.env' | ForEach-Object {
  if ($_ -match '^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$') { Set-Item -Path "env:$($Matches[1])" -Value $Matches[2] }
}
if (-not $env:EXPO_PUBLIC_SUPABASE_URL -or $env:EXPO_PUBLIC_SUPABASE_URL -match 'YOUR-PROJECT') {
  throw 'EXPO_PUBLIC_SUPABASE_URL in app\.env is empty or still the placeholder.'
}

# 2) Check the code first, so a broken update never reaches the phone.
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { throw 'TypeScript errors: fix them first.' }

# 3) Publish to the preview channel (the channel the installed APK listens to).
npx eas-cli update --channel preview --environment preview --platform android --message $Message --non-interactive
if ($LASTEXITCODE -ne 0) { throw 'eas update failed.' }

# 4) Make sure the bundle points at the real Supabase project, not the placeholder.
$ok = Select-String -Path 'dist\_expo\static\js\android\*.hbc' -Pattern ([regex]::Escape($env:EXPO_PUBLIC_SUPABASE_URL)) -Quiet
if ($ok) { Write-Host 'OK: update published with the right Supabase address. Open the app, close it, open again.' -ForegroundColor Green }
else { Write-Host 'WARNING: the bundle does not contain the Supabase address. Do not use this update; ask for help.' -ForegroundColor Red }
