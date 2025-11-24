# PowerShell script to copy panorama files from web app to backend
# Run this from the Backend directory: .\copy-panorama-files.ps1

$sourcePath = Join-Path $PSScriptRoot "..\shanku_app\yantra-app\public\panorama"
$destPath = Join-Path $PSScriptRoot "public\panorama"

Write-Host "Copying panorama files..." -ForegroundColor Cyan
Write-Host "Source: $sourcePath" -ForegroundColor Yellow
Write-Host "Destination: $destPath" -ForegroundColor Yellow

# Check if source exists
if (-not (Test-Path $sourcePath)) {
    Write-Host "ERROR: Source path not found: $sourcePath" -ForegroundColor Red
    Write-Host "Please ensure the panorama files exist in the web app." -ForegroundColor Red
    exit 1
}

# Create destination directory if it doesn't exist
if (-not (Test-Path $destPath)) {
    New-Item -ItemType Directory -Path $destPath -Force | Out-Null
    Write-Host "Created destination directory: $destPath" -ForegroundColor Green
}

# Copy files recursively
try {
    Copy-Item -Path "$sourcePath\*" -Destination $destPath -Recurse -Force
    Write-Host "`n✅ Successfully copied panorama files!" -ForegroundColor Green
    Write-Host "`nFiles are now available at: http://localhost:7000/panorama/index.html" -ForegroundColor Cyan
} catch {
    Write-Host "ERROR: Failed to copy files: $_" -ForegroundColor Red
    exit 1
}

# Verify key files
$keyFiles = @(
    "index.html",
    "indexdata\index.xml",
    "indexdata\index_vr.xml"
)

Write-Host "`nVerifying key files..." -ForegroundColor Cyan
foreach ($file in $keyFiles) {
    $filePath = Join-Path $destPath $file
    if (Test-Path $filePath) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file (MISSING)" -ForegroundColor Red
    }
}

Write-Host "`nDone! Start your backend server and test at:" -ForegroundColor Cyan
Write-Host "  http://localhost:7000/panorama/index.html" -ForegroundColor Yellow

