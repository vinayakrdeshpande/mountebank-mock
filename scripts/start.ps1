Param(
    [int]$Port = 2525
)

# Start dynamic-config.js in background
Write-Host "Starting dynamic-config.js (watching ./projects) ..."
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Error "Node.js is not installed or not in PATH. Install Node.js to continue."
    exit 1
}

# Start the watcher
$dc = Start-Process -FilePath node -ArgumentList 'dynamic-config.js' -PassThru
Write-Host "dynamic-config.js started (PID: $($dc.Id))"

Start-Sleep -Seconds 2

# Start mountebank (mb)
$mbCmd = Get-Command mb -ErrorAction SilentlyContinue
if (-not $mbCmd) {
    Write-Error "Mountebank (mb) not found. Install mountebank globally: npm install -g mountebank"
    exit 1
}

Write-Host "Starting Mountebank with ./config.json ..."
# Use Start-Process so we can return to shell
$mb = Start-Process -FilePath mb -ArgumentList "--configfile ./config.json --allowInjection --port $Port" -PassThru
Write-Host "Mountebank started (PID: $($mb.Id))"

Write-Host "To stop: npm run stop:dynamic or run ./scripts/stop.ps1"
