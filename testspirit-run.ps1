################################################################################
# TestSpirit - Comprehensive Test Suite Runner (Windows PowerShell)
# Runs all tests, linting, formatting checks, security audits, and validations
# Logs results to logs/testspirit/ and generates summary.json
################################################################################

$ErrorActionPreference = "Continue"

# Configuration
$ROOT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$LOG_DIR = Join-Path $ROOT_DIR "logs\testspirit"
$BACKEND_DIR = Join-Path $ROOT_DIR "backend"
$FRONTEND_DIR = Join-Path $ROOT_DIR "frontend"
$TIMESTAMP = Get-Date -Format "yyyyMMdd_HHmmss"

# Test results tracking
$script:TOTAL_TESTS = 0
$script:PASSED_TESTS = 0
$script:FAILED_TESTS = 0
$script:WARNINGS = 0
$script:START_TIME = Get-Date

# Create log directory
New-Item -ItemType Directory -Force -Path $LOG_DIR | Out-Null

# Utility functions
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
    $script:WARNINGS++
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Write-Header {
    param([string]$Title)
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
}

# Initialize summary JSON
function Initialize-Summary {
    $timestamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    
    $summary = @{
        timestamp = $timestamp
        duration_seconds = 0
        status = "running"
        results = @{
            backend_tests = @{ status = "pending"; passed = 0; failed = 0; duration = 0 }
            frontend_tests = @{ status = "pending"; passed = 0; failed = 0; duration = 0 }
            backend_lint = @{ status = "pending"; issues = 0 }
            frontend_lint = @{ status = "pending"; issues = 0 }
            backend_format = @{ status = "pending"; issues = 0 }
            frontend_format = @{ status = "pending"; issues = 0 }
            security_audit = @{ status = "pending"; vulnerabilities = 0 }
            prisma_validate = @{ status = "pending" }
        }
        warnings = 0
        errors = @()
    }
    
    $summary | ConvertTo-Json -Depth 10 | Set-Content (Join-Path $LOG_DIR "summary.json")
}

# Update summary JSON
function Update-Summary {
    param(
        [string]$Category,
        [string]$Status,
        [hashtable]$Extra = @{}
    )
    
    try {
        $summaryPath = Join-Path $LOG_DIR "summary.json"
        $summary = Get-Content $summaryPath | ConvertFrom-Json
        $summary.results.$Category.status = $Status
        
        foreach ($key in $Extra.Keys) {
            $summary.results.$Category.$key = $Extra[$key]
        }
        
        $summary | ConvertTo-Json -Depth 10 | Set-Content $summaryPath
    } catch {
        Write-Warning "Failed to update summary: $_"
    }
}

# Check if directory exists
function Test-Directory {
    param([string]$Path)
    
    if (-not (Test-Path $Path -PathType Container)) {
        Write-Warning "Directory not found: $Path"
        return $false
    }
    return $true
}

# Run backend tests
function Invoke-BackendTests {
    Write-Header "BACKEND TESTS"
    
    if (-not (Test-Directory $BACKEND_DIR)) {
        Write-Warning "Skipping backend tests"
        return $true
    }
    
    Push-Location $BACKEND_DIR
    $startTime = Get-Date
    
    Write-Info "Installing backend dependencies..."
    npm ci --silent > (Join-Path $LOG_DIR "backend-install.log") 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Backend dependency installation failed"
        Update-Summary "backend_tests" "failed"
        Pop-Location
        return $false
    }
    
    Write-Info "Running backend tests..."
    npm test -- --coverage --json --outputFile=(Join-Path $LOG_DIR "backend-test-results.json") > (Join-Path $LOG_DIR "backend-tests.log") 2>&1
    
    $duration = ((Get-Date) - $startTime).TotalSeconds
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Backend tests passed ($([math]::Round($duration, 2)) seconds)"
        Update-Summary "backend_tests" "passed" @{ duration = [math]::Round($duration, 2) }
        $script:PASSED_TESTS++
        Pop-Location
        return $true
    } else {
        Write-Error "Backend tests failed"
        Get-Content (Join-Path $LOG_DIR "backend-tests.log") | Write-Host
        Update-Summary "backend_tests" "failed" @{ duration = [math]::Round($duration, 2) }
        $script:FAILED_TESTS++
        Pop-Location
        return $false
    }
}

# Run frontend tests
function Invoke-FrontendTests {
    Write-Header "FRONTEND TESTS"
    
    if (-not (Test-Directory $FRONTEND_DIR)) {
        Write-Warning "Skipping frontend tests"
        return $true
    }
    
    Push-Location $FRONTEND_DIR
    $startTime = Get-Date
    
    Write-Info "Installing frontend dependencies..."
    npm ci --silent > (Join-Path $LOG_DIR "frontend-install.log") 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Frontend dependency installation failed"
        Update-Summary "frontend_tests" "failed"
        Pop-Location
        return $false
    }
    
    Write-Info "Running frontend tests..."
    npm test -- --run --coverage > (Join-Path $LOG_DIR "frontend-tests.log") 2>&1
    
    $duration = ((Get-Date) - $startTime).TotalSeconds
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Frontend tests passed ($([math]::Round($duration, 2)) seconds)"
        Update-Summary "frontend_tests" "passed" @{ duration = [math]::Round($duration, 2) }
        $script:PASSED_TESTS++
        Pop-Location
        return $true
    } else {
        Write-Error "Frontend tests failed"
        Get-Content (Join-Path $LOG_DIR "frontend-tests.log") | Write-Host
        Update-Summary "frontend_tests" "failed" @{ duration = [math]::Round($duration, 2) }
        $script:FAILED_TESTS++
        Pop-Location
        return $false
    }
}

# Run backend lint
function Invoke-BackendLint {
    Write-Header "BACKEND LINTING"
    
    if (-not (Test-Directory $BACKEND_DIR)) {
        Write-Warning "Skipping backend lint"
        return $true
    }
    
    Push-Location $BACKEND_DIR
    
    Write-Info "Running ESLint on backend..."
    npm run lint > (Join-Path $LOG_DIR "backend-lint.log") 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Backend lint passed"
        Update-Summary "backend_lint" "passed" @{ issues = 0 }
        $script:PASSED_TESTS++
        Pop-Location
        return $true
    } else {
        $logContent = Get-Content (Join-Path $LOG_DIR "backend-lint.log") -Raw
        $issues = ([regex]::Matches($logContent, "✖")).Count
        Write-Error "Backend lint failed with $issues issues"
        Write-Host $logContent
        Update-Summary "backend_lint" "failed" @{ issues = $issues }
        $script:FAILED_TESTS++
        Pop-Location
        return $false
    }
}

# Run frontend lint
function Invoke-FrontendLint {
    Write-Header "FRONTEND LINTING"
    
    if (-not (Test-Directory $FRONTEND_DIR)) {
        Write-Warning "Skipping frontend lint"
        return $true
    }
    
    Push-Location $FRONTEND_DIR
    
    Write-Info "Running ESLint on frontend..."
    npm run lint > (Join-Path $LOG_DIR "frontend-lint.log") 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Frontend lint passed"
        Update-Summary "frontend_lint" "passed" @{ issues = 0 }
        $script:PASSED_TESTS++
        Pop-Location
        return $true
    } else {
        $logContent = Get-Content (Join-Path $LOG_DIR "frontend-lint.log") -Raw
        $issues = ([regex]::Matches($logContent, "✖")).Count
        Write-Error "Frontend lint failed with $issues issues"
        Write-Host $logContent
        Update-Summary "frontend_lint" "failed" @{ issues = $issues }
        $script:FAILED_TESTS++
        Pop-Location
        return $false
    }
}

# Run format check
function Invoke-FormatCheck {
    Write-Header "FORMAT CHECKING"
    
    # Backend format check
    if (Test-Directory $BACKEND_DIR) {
        Push-Location $BACKEND_DIR
        Write-Info "Checking backend formatting..."
        npx prettier --check . > (Join-Path $LOG_DIR "backend-format.log") 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Backend formatting is correct"
            Update-Summary "backend_format" "passed" @{ issues = 0 }
            $script:PASSED_TESTS++
        } else {
            Write-Warning "Backend has formatting issues"
            Update-Summary "backend_format" "warning" @{ issues = 1 }
            $script:WARNINGS++
        }
        Pop-Location
    }
    
    # Frontend format check
    if (Test-Directory $FRONTEND_DIR) {
        Push-Location $FRONTEND_DIR
        Write-Info "Checking frontend formatting..."
        npx prettier --check . > (Join-Path $LOG_DIR "frontend-format.log") 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Frontend formatting is correct"
            Update-Summary "frontend_format" "passed" @{ issues = 0 }
            $script:PASSED_TESTS++
        } else {
            Write-Warning "Frontend has formatting issues"
            Update-Summary "frontend_format" "warning" @{ issues = 1 }
            $script:WARNINGS++
        }
        Pop-Location
    }
}

# Run security audit
function Invoke-SecurityAudit {
    Write-Header "SECURITY AUDIT"
    
    $vulnerabilities = 0
    
    # Backend audit
    if (Test-Directory $BACKEND_DIR) {
        Push-Location $BACKEND_DIR
        Write-Info "Running npm audit on backend..."
        npm audit --json > (Join-Path $LOG_DIR "backend-audit.json") 2>&1
        
        try {
            $auditData = Get-Content (Join-Path $LOG_DIR "backend-audit.json") | ConvertFrom-Json
            $backendVulns = $auditData.metadata.vulnerabilities.total
            if ($null -eq $backendVulns) { $backendVulns = 0 }
            $vulnerabilities += $backendVulns
        } catch {
            Write-Warning "Could not parse backend audit results"
        }
        Pop-Location
    }
    
    # Frontend audit
    if (Test-Directory $FRONTEND_DIR) {
        Push-Location $FRONTEND_DIR
        Write-Info "Running npm audit on frontend..."
        npm audit --json > (Join-Path $LOG_DIR "frontend-audit.json") 2>&1
        
        try {
            $auditData = Get-Content (Join-Path $LOG_DIR "frontend-audit.json") | ConvertFrom-Json
            $frontendVulns = $auditData.metadata.vulnerabilities.total
            if ($null -eq $frontendVulns) { $frontendVulns = 0 }
            $vulnerabilities += $frontendVulns
        } catch {
            Write-Warning "Could not parse frontend audit results"
        }
        Pop-Location
    }
    
    if ($vulnerabilities -eq 0) {
        Write-Success "No security vulnerabilities found"
        Update-Summary "security_audit" "passed" @{ vulnerabilities = 0 }
        $script:PASSED_TESTS++
    } else {
        Write-Warning "Found $vulnerabilities security vulnerabilities"
        Update-Summary "security_audit" "warning" @{ vulnerabilities = $vulnerabilities }
        $script:WARNINGS++
    }
}

# Run Prisma validation
function Invoke-PrismaValidate {
    Write-Header "PRISMA VALIDATION"
    
    $prismaDir = Join-Path $BACKEND_DIR "prisma"
    if (-not (Test-Path $prismaDir -PathType Container)) {
        Write-Warning "Skipping Prisma validation"
        return $true
    }
    
    Push-Location $BACKEND_DIR
    
    Write-Info "Validating Prisma schema..."
    npx prisma validate > (Join-Path $LOG_DIR "prisma-validate.log") 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Prisma schema is valid"
        Update-Summary "prisma_validate" "passed"
        $script:PASSED_TESTS++
        Pop-Location
        return $true
    } else {
        Write-Error "Prisma schema validation failed"
        Get-Content (Join-Path $LOG_DIR "prisma-validate.log") | Write-Host
        Update-Summary "prisma_validate" "failed"
        $script:FAILED_TESTS++
        Pop-Location
        return $false
    }
}

# Generate final report
function New-Report {
    Write-Header "TEST SUMMARY"
    
    $endTime = Get-Date
    $totalDuration = [math]::Round(($endTime - $script:START_TIME).TotalSeconds, 2)
    
    # Update final summary
    try {
        $summaryPath = Join-Path $LOG_DIR "summary.json"
        $summary = Get-Content $summaryPath | ConvertFrom-Json
        $summary.duration_seconds = $totalDuration
        $summary.status = if ($script:FAILED_TESTS -gt 0) { "failed" } else { "passed" }
        $summary.warnings = $script:WARNINGS
        $summary | ConvertTo-Json -Depth 10 | Set-Content $summaryPath
    } catch {
        Write-Warning "Failed to update final summary"
    }
    
    Write-Host ""
    Write-Host "Total Duration: $($totalDuration)s"
    Write-Host "Passed: $($script:PASSED_TESTS)"
    Write-Host "Failed: $($script:FAILED_TESTS)"
    Write-Host "Warnings: $($script:WARNINGS)"
    Write-Host ""
    Write-Host "Detailed logs available in: $LOG_DIR"
    Write-Host "Summary report: $(Join-Path $LOG_DIR 'summary.json')"
    Write-Host ""
    
    if ($script:FAILED_TESTS -gt 0) {
        Write-Error "TestSpirit completed with failures"
        return $false
    } else {
        Write-Success "TestSpirit completed successfully!"
        return $true
    }
}

# Main execution
function Main {
    Write-Header "TESTSPIRIT - Hospital DBS Test Suite"
    Write-Info "Starting comprehensive test suite..."
    Write-Info "Timestamp: $(Get-Date)"
    
    # Initialize
    Initialize-Summary
    
    # Run all checks
    Invoke-BackendTests
    Invoke-FrontendTests
    Invoke-BackendLint
    Invoke-FrontendLint
    Invoke-FormatCheck
    Invoke-SecurityAudit
    Invoke-PrismaValidate
    
    # Generate report and exit
    $success = New-Report
    
    if ($success) {
        exit 0
    } else {
        exit 1
    }
}

# Execute main function
Main
