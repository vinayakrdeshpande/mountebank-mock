Param(
    [switch]$ConvertProjects
)

Write-Host "Running Windows setup..."

# Check for node
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Warning "Node.js not found. Attempting to install via Chocolatey if available..."
    $choco = Get-Command choco -ErrorAction SilentlyContinue
    if ($choco) {
        Write-Host "Installing Node.js LTS via Chocolatey..."
        choco install nodejs-lts -y
        Refresh-Environment
    } else {
        Write-Host "Chocolatey not found. Please install Node.js from https://nodejs.org/ and re-run this script."
        exit 1
    }
}

# Ensure npm available
$npm = Get-Command npm -ErrorAction SilentlyContinue
if (-not $npm) {
    Write-Error "npm not found after Node install. Please verify your Node installation."
    exit 1
}

Write-Host "Node and npm found:" (node -v) (npm -v)

# Ensure mountebank (mb) is installed globally
$mb = Get-Command mb -ErrorAction SilentlyContinue
if (-not $mb) {
    Write-Host "Mountebank (mb) not found. Installing globally via npm..."
    npm install -g mountebank@2.8.2
}

# Install project dependencies
if (Test-Path -Path "./package.json") {
    Write-Host "Installing project dependencies (npm install)..."
    npm install
} else {
    Write-Warning "No package.json found in current directory. Skipping npm install."
}

if ($ConvertProjects) {
    Write-Host "Converting project config.json files to endpoints.generated.json..."
    node ./scripts/convert-configs.js --force
}

Write-Host "Setup complete. You can now run: npm run start:dynamic or npm run docker:up"
