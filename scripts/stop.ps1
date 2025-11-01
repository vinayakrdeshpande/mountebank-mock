Param()

Write-Host "Stopping dynamic-config.js and Mountebank processes..."

# Find processes where command line contains dynamic-config.js or mb --configfile
$procs = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and ($_.CommandLine -match 'dynamic-config.js' -or $_.CommandLine -match 'mb' -and $_.CommandLine -match '--configfile') }

if (-not $procs) {
    Write-Host "No matching processes found."
    exit 0
}

foreach ($p in $procs) {
    try {
        Write-Host "Stopping PID $($p.ProcessId): $($p.CommandLine)"
        Stop-Process -Id $p.ProcessId -Force -ErrorAction Stop
    } catch {
        Write-Warning "Failed to stop PID $($p.ProcessId): $_"
    }
}

Write-Host "Stop commands issued. Verify processes are terminated."