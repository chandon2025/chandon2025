$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "unilost-backend"
$frontend = Join-Path $root "unilost-frontend"

if (!(Test-Path (Join-Path $backend "package.json"))) {
  throw "UniLost backend was not found at $backend"
}
if (!(Test-Path (Join-Path $frontend "package.json"))) {
  throw "UniLost frontend was not found at $frontend"
}

Write-Host "Starting UniLost backend and frontend..." -ForegroundColor Cyan
Start-Process powershell -WorkingDirectory $backend -ArgumentList "-NoExit", "-Command", "npm run dev"
Start-Process powershell -WorkingDirectory $frontend -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host "Backend:  http://localhost:5000/api/v1/health" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173 (Vite may select the next available port)" -ForegroundColor Green
