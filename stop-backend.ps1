$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PidDir = Join-Path $RootDir ".pids"

if (-not (Test-Path $PidDir)) {
    Write-Host "No running PID files found." -ForegroundColor Yellow
    exit 0
}

Get-ChildItem $PidDir -Filter "*.pid" | ForEach-Object {
    $svc = $_.BaseName
    $pidVal = (Get-Content $_.FullName -ErrorAction SilentlyContinue).Trim()
    if ($pidVal -match '^\d+$') {
        $proc = Get-Process -Id ([int]$pidVal) -ErrorAction SilentlyContinue
        if ($proc) {
            Stop-Process -Id ([int]$pidVal) -Force -ErrorAction SilentlyContinue
            Write-Host "Stopped $svc (PID $pidVal)" -ForegroundColor Cyan
        }
    }
    Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
}
Write-Host "All tracked microservices stopped." -ForegroundColor Green
