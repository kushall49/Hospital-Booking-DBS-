#!/bin/bash

################################################################################
# TestSpirit - Comprehensive Test Suite Runner
# Runs all tests, linting, formatting checks, security audits, and validations
# Logs results to logs/testspirit/ and generates summary.json
################################################################################

set -e  # Exit on error
set -o pipefail  # Catch errors in pipelines

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="$ROOT_DIR/logs/testspirit"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

# Test results tracking
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0
WARNINGS=0

# Create log directory
mkdir -p "$LOG_DIR"

# Utility functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
    ((WARNINGS++))
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo ""
    echo "============================================================"
    echo "  $1"
    echo "============================================================"
}

# Initialize summary JSON
init_summary() {
    cat > "$LOG_DIR/summary.json" <<EOF
{
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "duration_seconds": 0,
  "status": "running",
  "results": {
    "backend_tests": {"status": "pending", "passed": 0, "failed": 0, "duration": 0},
    "frontend_tests": {"status": "pending", "passed": 0, "failed": 0, "duration": 0},
    "backend_lint": {"status": "pending", "issues": 0},
    "frontend_lint": {"status": "pending", "issues": 0},
    "backend_format": {"status": "pending", "issues": 0},
    "frontend_format": {"status": "pending", "issues": 0},
    "security_audit": {"status": "pending", "vulnerabilities": 0},
    "prisma_validate": {"status": "pending"}
  },
  "warnings": 0,
  "errors": []
}
EOF
}

# Update summary JSON
update_summary() {
    local category=$1
    local status=$2
    local extra=$3
    
    python3 -c "
import json
with open('$LOG_DIR/summary.json', 'r') as f:
    data = json.load(f)
data['results']['$category']['status'] = '$status'
$extra
with open('$LOG_DIR/summary.json', 'w') as f:
    json.dump(data, f, indent=2)
" 2>/dev/null || node -e "
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('$LOG_DIR/summary.json', 'utf8'));
data.results['$category'].status = '$status';
$extra
fs.writeFileSync('$LOG_DIR/summary.json', JSON.stringify(data, null, 2));
"
}

# Check if directory exists
check_dir() {
    if [ ! -d "$1" ]; then
        log_warning "Directory not found: $1"
        return 1
    fi
    return 0
}

# Run backend tests
run_backend_tests() {
    print_header "BACKEND TESTS"
    
    if ! check_dir "$BACKEND_DIR"; then
        log_warning "Skipping backend tests"
        return 0
    fi
    
    cd "$BACKEND_DIR"
    local start_time=$(date +%s)
    
    log_info "Installing backend dependencies..."
    npm ci --silent > "$LOG_DIR/backend-install.log" 2>&1 || {
        log_error "Backend dependency installation failed"
        update_summary "backend_tests" "failed" ""
        return 1
    }
    
    log_info "Running backend tests..."
    if npm test -- --coverage --json --outputFile="$LOG_DIR/backend-test-results.json" > "$LOG_DIR/backend-tests.log" 2>&1; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        log_success "Backend tests passed ($duration seconds)"
        update_summary "backend_tests" "passed" "data['results']['backend_tests']['duration'] = $duration"
        ((PASSED_TESTS++))
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        log_error "Backend tests failed"
        cat "$LOG_DIR/backend-tests.log"
        update_summary "backend_tests" "failed" "data['results']['backend_tests']['duration'] = $duration"
        ((FAILED_TESTS++))
        return 1
    fi
    
    cd "$ROOT_DIR"
}

# Run frontend tests
run_frontend_tests() {
    print_header "FRONTEND TESTS"
    
    if ! check_dir "$FRONTEND_DIR"; then
        log_warning "Skipping frontend tests"
        return 0
    fi
    
    cd "$FRONTEND_DIR"
    local start_time=$(date +%s)
    
    log_info "Installing frontend dependencies..."
    npm ci --silent > "$LOG_DIR/frontend-install.log" 2>&1 || {
        log_error "Frontend dependency installation failed"
        update_summary "frontend_tests" "failed" ""
        return 1
    }
    
    log_info "Running frontend tests..."
    if npm test -- --run --coverage > "$LOG_DIR/frontend-tests.log" 2>&1; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        log_success "Frontend tests passed ($duration seconds)"
        update_summary "frontend_tests" "passed" "data['results']['frontend_tests']['duration'] = $duration"
        ((PASSED_TESTS++))
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        log_error "Frontend tests failed"
        cat "$LOG_DIR/frontend-tests.log"
        update_summary "frontend_tests" "failed" "data['results']['frontend_tests']['duration'] = $duration"
        ((FAILED_TESTS++))
        return 1
    fi
    
    cd "$ROOT_DIR"
}

# Run backend lint
run_backend_lint() {
    print_header "BACKEND LINTING"
    
    if ! check_dir "$BACKEND_DIR"; then
        log_warning "Skipping backend lint"
        return 0
    fi
    
    cd "$BACKEND_DIR"
    
    log_info "Running ESLint on backend..."
    if npm run lint > "$LOG_DIR/backend-lint.log" 2>&1; then
        log_success "Backend lint passed"
        update_summary "backend_lint" "passed" "data['results']['backend_lint']['issues'] = 0"
        ((PASSED_TESTS++))
    else
        local issues=$(grep -c "✖" "$LOG_DIR/backend-lint.log" || echo "0")
        log_error "Backend lint failed with $issues issues"
        cat "$LOG_DIR/backend-lint.log"
        update_summary "backend_lint" "failed" "data['results']['backend_lint']['issues'] = $issues"
        ((FAILED_TESTS++))
        return 1
    fi
    
    cd "$ROOT_DIR"
}

# Run frontend lint
run_frontend_lint() {
    print_header "FRONTEND LINTING"
    
    if ! check_dir "$FRONTEND_DIR"; then
        log_warning "Skipping frontend lint"
        return 0
    fi
    
    cd "$FRONTEND_DIR"
    
    log_info "Running ESLint on frontend..."
    if npm run lint > "$LOG_DIR/frontend-lint.log" 2>&1; then
        log_success "Frontend lint passed"
        update_summary "frontend_lint" "passed" "data['results']['frontend_lint']['issues'] = 0"
        ((PASSED_TESTS++))
    else
        local issues=$(grep -c "✖" "$LOG_DIR/frontend-lint.log" || echo "0")
        log_error "Frontend lint failed with $issues issues"
        cat "$LOG_DIR/frontend-lint.log"
        update_summary "frontend_lint" "failed" "data['results']['frontend_lint']['issues'] = $issues"
        ((FAILED_TESTS++))
        return 1
    fi
    
    cd "$ROOT_DIR"
}

# Run format check
run_format_check() {
    print_header "FORMAT CHECKING"
    
    # Backend format check
    if check_dir "$BACKEND_DIR"; then
        cd "$BACKEND_DIR"
        log_info "Checking backend formatting..."
        if npx prettier --check . > "$LOG_DIR/backend-format.log" 2>&1; then
            log_success "Backend formatting is correct"
            update_summary "backend_format" "passed" "data['results']['backend_format']['issues'] = 0"
            ((PASSED_TESTS++))
        else
            log_warning "Backend has formatting issues"
            update_summary "backend_format" "warning" "data['results']['backend_format']['issues'] = 1"
            ((WARNINGS++))
        fi
        cd "$ROOT_DIR"
    fi
    
    # Frontend format check
    if check_dir "$FRONTEND_DIR"; then
        cd "$FRONTEND_DIR"
        log_info "Checking frontend formatting..."
        if npx prettier --check . > "$LOG_DIR/frontend-format.log" 2>&1; then
            log_success "Frontend formatting is correct"
            update_summary "frontend_format" "passed" "data['results']['frontend_format']['issues'] = 0"
            ((PASSED_TESTS++))
        else
            log_warning "Frontend has formatting issues"
            update_summary "frontend_format" "warning" "data['results']['frontend_format']['issues'] = 1"
            ((WARNINGS++))
        fi
        cd "$ROOT_DIR"
    fi
}

# Run security audit
run_security_audit() {
    print_header "SECURITY AUDIT"
    
    local vulnerabilities=0
    
    # Backend audit
    if check_dir "$BACKEND_DIR"; then
        cd "$BACKEND_DIR"
        log_info "Running npm audit on backend..."
        npm audit --json > "$LOG_DIR/backend-audit.json" 2>&1 || true
        local backend_vulns=$(node -e "
            const fs = require('fs');
            try {
                const audit = JSON.parse(fs.readFileSync('$LOG_DIR/backend-audit.json', 'utf8'));
                console.log(audit.metadata?.vulnerabilities?.total || 0);
            } catch(e) { console.log(0); }
        ")
        vulnerabilities=$((vulnerabilities + backend_vulns))
        cd "$ROOT_DIR"
    fi
    
    # Frontend audit
    if check_dir "$FRONTEND_DIR"; then
        cd "$FRONTEND_DIR"
        log_info "Running npm audit on frontend..."
        npm audit --json > "$LOG_DIR/frontend-audit.json" 2>&1 || true
        local frontend_vulns=$(node -e "
            const fs = require('fs');
            try {
                const audit = JSON.parse(fs.readFileSync('$LOG_DIR/frontend-audit.json', 'utf8'));
                console.log(audit.metadata?.vulnerabilities?.total || 0);
            } catch(e) { console.log(0); }
        ")
        vulnerabilities=$((vulnerabilities + frontend_vulns))
        cd "$ROOT_DIR"
    fi
    
    if [ "$vulnerabilities" -eq 0 ]; then
        log_success "No security vulnerabilities found"
        update_summary "security_audit" "passed" "data['results']['security_audit']['vulnerabilities'] = 0"
        ((PASSED_TESTS++))
    else
        log_warning "Found $vulnerabilities security vulnerabilities"
        update_summary "security_audit" "warning" "data['results']['security_audit']['vulnerabilities'] = $vulnerabilities"
        ((WARNINGS++))
    fi
}

# Run Prisma validation
run_prisma_validate() {
    print_header "PRISMA VALIDATION"
    
    if ! check_dir "$BACKEND_DIR/prisma"; then
        log_warning "Skipping Prisma validation"
        return 0
    fi
    
    cd "$BACKEND_DIR"
    
    log_info "Validating Prisma schema..."
    if npx prisma validate > "$LOG_DIR/prisma-validate.log" 2>&1; then
        log_success "Prisma schema is valid"
        update_summary "prisma_validate" "passed" ""
        ((PASSED_TESTS++))
    else
        log_error "Prisma schema validation failed"
        cat "$LOG_DIR/prisma-validate.log"
        update_summary "prisma_validate" "failed" ""
        ((FAILED_TESTS++))
        return 1
    fi
    
    cd "$ROOT_DIR"
}

# Generate final report
generate_report() {
    print_header "TEST SUMMARY"
    
    local end_time=$(date +%s)
    local total_duration=$((end_time - START_TIME))
    
    # Update final summary
    node -e "
        const fs = require('fs');
        const data = JSON.parse(fs.readFileSync('$LOG_DIR/summary.json', 'utf8'));
        data.duration_seconds = $total_duration;
        data.status = $FAILED_TESTS > 0 ? 'failed' : 'passed';
        data.warnings = $WARNINGS;
        fs.writeFileSync('$LOG_DIR/summary.json', JSON.stringify(data, null, 2));
    "
    
    echo ""
    echo "Total Duration: ${total_duration}s"
    echo "Passed: $PASSED_TESTS"
    echo "Failed: $FAILED_TESTS"
    echo "Warnings: $WARNINGS"
    echo ""
    echo "Detailed logs available in: $LOG_DIR"
    echo "Summary report: $LOG_DIR/summary.json"
    echo ""
    
    if [ "$FAILED_TESTS" -gt 0 ]; then
        log_error "TestSpirit completed with failures"
        return 1
    else
        log_success "TestSpirit completed successfully!"
        return 0
    fi
}

# Main execution
main() {
    local START_TIME=$(date +%s)
    
    print_header "TESTSPIRIT - Hospital DBS Test Suite"
    log_info "Starting comprehensive test suite..."
    log_info "Timestamp: $(date)"
    
    # Initialize
    init_summary
    
    # Run all checks (continue on failure to collect all results)
    set +e
    
    run_backend_tests
    run_frontend_tests
    run_backend_lint
    run_frontend_lint
    run_format_check
    run_security_audit
    run_prisma_validate
    
    # Generate report and exit
    generate_report
    local exit_code=$?
    
    exit $exit_code
}

# Execute main function
main "$@"
