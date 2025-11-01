Param(
    [int]$Port = 2525
)

Write-Host "Cleaning processes listening on port $Port ..."

# Use netstat to find PID(s) listening on the port
$net = netstat -ano | Select-String ":$Port\s"
if (-not $net) {
    Write-Host "No processes found listening on port $Port."
    exit 0
}

$lines = $net -split "\r?\n"
$pids = @()
foreach ($line in $lines) {
    $parts = $line -split '\s+' | Where-Object { $_ -ne '' }
    if ($parts.Length -ge 5) {
        $pid = $parts[-1]
        if ($pid -match '^[0-9]+$') { $pids += $pid }
    }
}
$pids = $pids | Select-Object -Unique

if (-not $pids) {
    Write-Host "No PIDs identified for port $Port."
    exit 0
}

foreach ($pid in $pids) {
    try {
        Write-Host "Killing PID $pid ..."
        Stop-Process -Id $pid -Force -ErrorAction Stop
    } catch {
        Write-Warning "Could not kill PID $pid: $_"
        Write-Host "Attempting taskkill fallback..."
        cmd /c "taskkill /PID $pid /F" | Out-Null
    }
}

Write-Host "Port cleanup complete."
