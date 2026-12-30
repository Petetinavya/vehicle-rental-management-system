param(
    [ValidateSet("mysql", "local")]
    [string]$Profile = "mysql",
    [switch]$SkipBuild,
    [switch]$DisableKafka
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$EnvFile = Join-Path $RootDir ".env"
$LogDir = Join-Path $RootDir "logs"
$PidDir = Join-Path $RootDir ".pids"

New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
New-Item -ItemType Directory -Force -Path $PidDir | Out-Null

# Helper: Generate cryptographically random Base64 key
function New-RandomBase64Key {
    param([int]$Bytes = 48)
    $buf = New-Object byte[] $Bytes
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buf)
    return [Convert]::ToBase64String($buf)
}

# Load or bootstrap .env (gitignored)
if (-not (Test-Path $EnvFile)) {
    Write-Host "[SETUP] Creating local .env with generated JWT & internal keys (gitignored)..." -ForegroundColor Cyan
    $jwtSecret = New-RandomBase64Key -Bytes 48
    $internalKey = New-RandomBase64Key -Bytes 32
    @"
SPRING_PROFILES_ACTIVE=$Profile
DB_URL=jdbc:mysql://localhost:3306/vehicle_rental_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=root
DB_PASSWORD=
JWT_SECRET=$jwtSecret
JWT_EXPIRATION_MS=86400000
KAFKA_ENABLED=true
KAFKA_BOOTSTRAP_SERVERS=localhost:9092
EUREKA_PORT=8761
GATEWAY_PORT=8090
INTERNAL_SERVICE_KEY=$internalKey
"@ | Set-Content -Path $EnvFile -Encoding UTF8
}

# Load .env into current process environment
Get-Content $EnvFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
        $idx = $line.IndexOf("=")
        $key = $line.Substring(0, $idx).Trim()
        $val = $line.Substring($idx + 1).Trim()
        if (-not [Environment]::GetEnvironmentVariable($key, "Process")) {
            [Environment]::SetEnvironmentVariable($key, $val, "Process")
        }
    }
}

$env:SPRING_PROFILES_ACTIVE = $Profile
if ($DisableKafka) {
    $env:KAFKA_ENABLED = "false"
}
if (-not $env:JWT_SECRET -or $env:JWT_SECRET -like "REPLACE_*") {
    $env:JWT_SECRET = New-RandomBase64Key -Bytes 48
    Write-Host "[WARN] Generated ephemeral JWT_SECRET for this session." -ForegroundColor Yellow
}
if (-not $env:INTERNAL_SERVICE_KEY -or $env:INTERNAL_SERVICE_KEY -like "REPLACE_*") {
    $env:INTERNAL_SERVICE_KEY = New-RandomBase64Key -Bytes 32
}

# Locate Java 17 if available
$JavaExe = "java"
if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) {
    $JavaExe = Join-Path $env:JAVA_HOME "bin\java.exe"
}

$BackendDir = Join-Path $RootDir "backend"

if (-not $SkipBuild) {
    Write-Host "[BUILD] Compiling all 8 Spring Boot microservices..." -ForegroundColor Cyan
    Push-Location $BackendDir
    try {
        & mvn clean package -DskipTests -B
        if ($LASTEXITCODE -ne 0) { throw "Maven build failed!" }
    } finally {
        Pop-Location
    }
}

$Services = @(
    @{ Name = "eureka-server";        Port = 8761; Wait = 10 },
    @{ Name = "auth-service";         Port = 8081; Wait = 3  },
    @{ Name = "user-service";         Port = 8082; Wait = 3  },
    @{ Name = "vehicle-service";      Port = 8083; Wait = 3  },
    @{ Name = "booking-service";      Port = 8084; Wait = 3  },
    @{ Name = "payment-service";      Port = 8085; Wait = 3  },
    @{ Name = "notification-service"; Port = 8086; Wait = 3  },
    @{ Name = "api-gateway";          Port = 8090; Wait = 5  }
)

Write-Host "[START] Starting microservices with profile '$Profile' (Kafka=$($env:KAFKA_ENABLED))..." -ForegroundColor Green

foreach ($svc in $Services) {
    $jarPattern = Join-Path $BackendDir "$($svc.Name)\target\$($svc.Name)-*.jar"
    $jar = Get-ChildItem $jarPattern -ErrorAction SilentlyContinue | Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1
    if (-not $jar) {
        throw "JAR not found for $($svc.Name) at $jarPattern. Run without -SkipBuild."
    }

    $stdoutLog = Join-Path $LogDir "$($svc.Name).out.log"
    $stderrLog = Join-Path $LogDir "$($svc.Name).err.log"
    $pidFile   = Join-Path $PidDir "$($svc.Name).pid"

    $argsList = @("-Xmx256m", "-jar", "`"$($jar.FullName)`"", "--spring.profiles.active=$Profile")
    $proc = Start-Process -FilePath $JavaExe -ArgumentList $argsList -WorkingDirectory (Join-Path $BackendDir $svc.Name) `
        -RedirectStandardOutput $stdoutLog -RedirectStandardError $stderrLog -PassThru -WindowStyle Hidden
    $proc.Id | Set-Content $pidFile
    Write-Host "  -> Started $($svc.Name) (PID $($proc.Id), Port $($svc.Port))" -ForegroundColor Gray
    Start-Sleep -Seconds $svc.Wait
}

Write-Host "`nAll 8 microservices launched!" -ForegroundColor Green
Write-Host "  Eureka Dashboard : http://localhost:8761"
Write-Host "  API Gateway      : http://localhost:8090"
Write-Host "  Logs Directory   : $LogDir"
Write-Host "  Stop all         : .\stop-backend.ps1"
