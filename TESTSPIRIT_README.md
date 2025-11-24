# 🧪 TestSpirit - Comprehensive Test Suite for Hospital DBS

TestSpirit is a production-ready testing and quality assurance framework for the Hospital Patient Record System. It provides automated testing, linting, formatting, security auditing, and validation across the entire monorepo.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Quick Start](#quick-start)
- [Commands](#commands)
- [Architecture](#architecture)
- [Test Coverage](#test-coverage)
- [CI/CD Integration](#cicd-integration)
- [VS Code Integration](#vs-code-integration)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

TestSpirit ensures code quality, security, and reliability across the entire Hospital DBS application by:

- ✅ Running **unit tests** and **integration tests** for backend and frontend
- ✅ Performing **static code analysis** with ESLint
- ✅ Checking **code formatting** with Prettier
- ✅ Running **security audits** with npm audit
- ✅ Validating **Prisma schema** integrity
- ✅ Generating **detailed logs** and **JSON reports**
- ✅ Providing **auto-fix** capabilities for common issues
- ✅ Supporting **CI/CD pipelines** with GitHub Actions

---

## ✨ Features

### 🧪 Comprehensive Testing
- **Backend Tests**: Jest-based unit and integration tests
- **Frontend Tests**: Vitest-based component and integration tests
- **API Contract Tests**: Validates API endpoints and responses
- **Database Tests**: Prisma schema validation and migration checks
- **Coverage Reports**: Collects and reports test coverage metrics

### 🔍 Code Quality
- **ESLint**: Identifies code quality issues and anti-patterns
- **Prettier**: Enforces consistent code formatting
- **TypeScript**: Type checking across backend and frontend
- **Unused Code Detection**: Finds unused imports and variables

### 🔒 Security
- **Dependency Audits**: Scans for known vulnerabilities
- **Prisma Validation**: Ensures database schema integrity
- **OWASP Best Practices**: Follows security guidelines

### 📊 Reporting
- **JSON Summary**: Machine-readable test results
- **Detailed Logs**: Individual logs for each test category
- **CI/CD Artifacts**: Uploads logs to GitHub Actions
- **Visual Indicators**: Color-coded console output

### 🛠️ Auto-Fix
- **ESLint Auto-Fix**: Automatically fixes linting issues
- **Prettier Format**: Auto-formats all code files
- **Import Cleanup**: Removes unused imports
- **Build Cleanup**: Cleans build artifacts

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20.x or higher
- **npm** 10.x or higher
- **PostgreSQL** 15.x (for database tests)
- **Git** (for CI/CD)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd "Hospital DBS"
   ```

2. **Install dependencies**:
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd ../frontend
   npm install
   ```

3. **Set up environment**:
   ```bash
   # Copy environment templates
   cp .env.example .env
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   
   # Update DATABASE_URL in backend/.env
   ```

4. **Make scripts executable** (Linux/Mac):
   ```bash
   chmod +x testspirit-run.sh
   chmod +x testspirit-fix.js
   ```

### Running TestSpirit

#### 🪟 Windows (PowerShell)
```powershell
# Run full test suite
.\testspirit-run.ps1

# Run auto-fix
node testspirit-fix.js
```

#### 🐧 Linux / 🍎 macOS
```bash
# Run full test suite
./testspirit-run.sh

# Run auto-fix
./testspirit-fix.js
# or
node testspirit-fix.js
```

---

## 📝 Commands

### Main Scripts

| Script | Description | Platform |
|--------|-------------|----------|
| `testspirit-run.sh` | Runs complete test suite | Linux/Mac |
| `testspirit-run.ps1` | Runs complete test suite | Windows |
| `testspirit-fix.js` | Auto-fixes code issues | All |

### Backend Scripts

```bash
cd backend

# Run tests
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # With coverage

# Linting
npm run lint               # Check for issues
npm run lint:fix           # Auto-fix issues

# Formatting
npm run format             # Format all files
npm run format:check       # Check formatting

# Security
npm run audit              # Security audit
npm run audit:fix          # Auto-fix vulnerabilities

# Prisma
npm run validate           # Validate schema
npx prisma generate        # Generate client
npx prisma migrate dev     # Run migrations
```

### Frontend Scripts

```bash
cd frontend

# Run tests
npm test                   # Run all tests
npm run test:watch        # Watch mode
npm run test:coverage     # With coverage
npm run test:ui           # Vitest UI

# Linting
npm run lint              # Check for issues
npm run lint:fix          # Auto-fix issues

# Formatting
npm run format            # Format all files
npm run format:check      # Check formatting

# Build
npm run build             # Production build
npm run preview           # Preview build
```

---

## 🏗️ Architecture

### Directory Structure

```
Hospital DBS/
├── testspirit-run.sh         # Main test runner (Linux/Mac)
├── testspirit-run.ps1        # Main test runner (Windows)
├── testspirit-fix.js         # Auto-fix script
├── TESTSPIRIT_README.md      # This file
├── COPILOT_COMMANDS.md       # Copilot integration
│
├── .github/
│   └── workflows/
│       └── testspirit.yml    # CI/CD pipeline
│
├── .vscode/
│   ├── tasks.json            # VS Code tasks
│   ├── keybindings.json      # Keyboard shortcuts
│   └── extensions.json       # Recommended extensions
│
├── logs/
│   └── testspirit/           # Test execution logs
│       ├── backend-tests.log
│       ├── frontend-tests.log
│       ├── backend-lint.log
│       ├── frontend-lint.log
│       ├── backend-audit.json
│       ├── frontend-audit.json
│       ├── prisma-validate.log
│       └── summary.json
│
├── backend/
│   ├── src/
│   │   └── __tests__/        # Backend tests
│   ├── jest.config.js        # Jest configuration
│   └── package.json          # Backend dependencies
│
└── frontend/
    ├── src/
    │   └── __tests__/        # Frontend tests
    ├── vitest.config.ts      # Vitest configuration
    └── package.json          # Frontend dependencies
```

### Test Flow

```
┌─────────────────────────────────────────────────────────┐
│              TestSpirit Execution Flow                   │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   1. Initialize Summary JSON      │
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   2. Backend Tests (Jest)        │
        │      - Unit tests                │
        │      - Integration tests         │
        │      - Coverage collection       │
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   3. Frontend Tests (Vitest)     │
        │      - Component tests           │
        │      - Integration tests         │
        │      - Coverage collection       │
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   4. ESLint (Backend + Frontend) │
        │      - Code quality checks       │
        │      - Best practices            │
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   5. Prettier Format Check       │
        │      - Code formatting           │
        │      - Consistency validation    │
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   6. Security Audit (npm)        │
        │      - Vulnerability scanning    │
        │      - Dependency analysis       │
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   7. Prisma Validation           │
        │      - Schema integrity          │
        │      - Migration checks          │
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   8. Generate Final Report       │
        │      - Update summary.json       │
        │      - Display results           │
        │      - Exit with status code     │
        └──────────────────────────────────┘
```

### Log Files

| File | Description | Format |
|------|-------------|--------|
| `backend-tests.log` | Backend test execution output | Text |
| `frontend-tests.log` | Frontend test execution output | Text |
| `backend-lint.log` | ESLint results for backend | Text |
| `frontend-lint.log` | ESLint results for frontend | Text |
| `backend-format.log` | Prettier check for backend | Text |
| `frontend-format.log` | Prettier check for frontend | Text |
| `backend-audit.json` | npm audit results for backend | JSON |
| `frontend-audit.json` | npm audit results for frontend | JSON |
| `prisma-validate.log` | Prisma schema validation | Text |
| `summary.json` | Complete test summary | JSON |

### Summary JSON Structure

```json
{
  "timestamp": "2025-11-24T12:34:56Z",
  "duration_seconds": 45.23,
  "status": "passed",
  "results": {
    "backend_tests": {
      "status": "passed",
      "passed": 24,
      "failed": 0,
      "duration": 12.5
    },
    "frontend_tests": {
      "status": "passed",
      "passed": 18,
      "failed": 0,
      "duration": 8.3
    },
    "backend_lint": {
      "status": "passed",
      "issues": 0
    },
    "frontend_lint": {
      "status": "passed",
      "issues": 0
    },
    "backend_format": {
      "status": "passed",
      "issues": 0
    },
    "frontend_format": {
      "status": "passed",
      "issues": 0
    },
    "security_audit": {
      "status": "warning",
      "vulnerabilities": 2
    },
    "prisma_validate": {
      "status": "passed"
    }
  },
  "warnings": 1,
  "errors": []
}
```

---

## 📊 Test Coverage

### Backend Test Categories

#### 1. **Unit Tests**
- **Controllers**: Test individual controller functions
- **Middleware**: Test auth, validation, error handling
- **Utils**: Test helper functions (pagination, JWT, etc.)
- **Config**: Test configuration loading

Example test location: `backend/src/__tests__/unit/`

#### 2. **Integration Tests**
- **API Endpoints**: Test complete request/response cycles
- **Database Operations**: Test Prisma queries
- **Authentication Flow**: Test login, register, refresh tokens
- **RBAC**: Test role-based access control

Example test location: `backend/src/__tests__/integration/`

#### 3. **E2E Tests**
- **User Workflows**: Complete user journeys
- **Appointment Booking**: End-to-end appointment creation
- **Prescription Management**: Doctor prescribing workflow

Example test location: `backend/src/__tests__/e2e/`

### Frontend Test Categories

#### 1. **Component Tests**
- **UI Components**: Test React components in isolation
- **Props Validation**: Test component prop handling
- **Event Handlers**: Test user interactions
- **Rendering**: Test conditional rendering

Example test location: `frontend/src/components/__tests__/`

#### 2. **Integration Tests**
- **Page Components**: Test complete page rendering
- **API Integration**: Test API service calls
- **State Management**: Test Zustand store
- **Routing**: Test React Router navigation

Example test location: `frontend/src/pages/__tests__/`

#### 3. **Accessibility Tests**
- **ARIA Labels**: Test screen reader support
- **Keyboard Navigation**: Test keyboard accessibility
- **Color Contrast**: Test visual accessibility

### Coverage Thresholds

```javascript
// Backend (jest.config.js)
coverageThreshold: {
  global: {
    branches: 70,
    functions: 70,
    lines: 70,
    statements: 70
  }
}

// Frontend (vitest.config.ts)
coverage: {
  statements: 70,
  branches: 70,
  functions: 70,
  lines: 70
}
```

---

## 🔄 CI/CD Integration

### GitHub Actions Workflow

TestSpirit automatically runs on:
- ✅ **Push to main branch**
- ✅ **Pull requests**
- ✅ **Manual workflow dispatch**

### Workflow Steps

1. **Checkout Code**: Clone repository
2. **Setup Node.js**: Install Node.js 20.x
3. **Install Backend Dependencies**: `cd backend && npm ci`
4. **Install Frontend Dependencies**: `cd frontend && npm ci`
5. **Run TestSpirit**: Execute test suite
6. **Upload Artifacts**: Upload logs to GitHub
7. **Fail on Errors**: Exit with non-zero code on failures

### Viewing CI Results

1. Go to **GitHub Actions** tab
2. Click on the latest workflow run
3. View **TestSpirit** job
4. Download **test-logs** artifact for detailed logs

### Example Workflow Usage

```yaml
name: TestSpirit CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  testspirit:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Run TestSpirit
        run: ./testspirit-run.sh
      
      - name: Upload Logs
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-logs
          path: logs/testspirit/
```

---

## 💻 VS Code Integration

### Keyboard Shortcuts

| Shortcut | Command | Description |
|----------|---------|-------------|
| `Ctrl+Alt+T` | Run TestSpirit | Runs complete test suite |
| `Ctrl+Alt+F` | TestSpirit Fix | Auto-fixes code issues |
| `Ctrl+Shift+T` | Backend Tests | Runs backend tests only |
| `Ctrl+Shift+F` | Frontend Tests | Runs frontend tests only |

### VS Code Tasks

Access via `Terminal > Run Task...` or `Ctrl+Shift+P > Tasks: Run Task`

- **TestSpirit: Run All Tests**
- **TestSpirit: Auto-Fix Code**
- **TestSpirit: Backend Tests Only**
- **TestSpirit: Frontend Tests Only**
- **TestSpirit: Prisma Validate**
- **TestSpirit: Security Audit**

### Recommended Extensions

Install via `.vscode/extensions.json`:

- **ESLint** (`dbaeumer.vscode-eslint`)
- **Prettier** (`esbenp.prettier-vscode`)
- **Prisma** (`Prisma.prisma`)
- **Jest** (`Orta.vscode-jest`)
- **GitHub Copilot** (`GitHub.copilot`)
- **GitLens** (`eamodio.gitlens`)

---

## 🤖 Copilot Integration

Use these commands in GitHub Copilot Chat:

### `/run-testspirit`
Executes the complete TestSpirit suite.

**Usage:**
```
/run-testspirit
```

### `/fix-testspirit`
Runs auto-fix to resolve linting and formatting issues.

**Usage:**
```
/fix-testspirit
```

### `/analyze-errors`
Analyzes TestSpirit error logs and suggests fixes.

**Usage:**
```
/analyze-errors logs/testspirit/backend-tests.log
```

### `/generate-tests backend`
Generates unit tests for backend code.

**Usage:**
```
/generate-tests backend src/controllers/patientController.ts
```

### `/generate-tests frontend`
Generates component tests for frontend code.

**Usage:**
```
/generate-tests frontend src/components/PatientCard.tsx
```

See `COPILOT_COMMANDS.md` for complete documentation.

---

## 🔧 Troubleshooting

### Common Issues

#### Issue: "Permission denied" on Linux/Mac

**Solution:**
```bash
chmod +x testspirit-run.sh
chmod +x testspirit-fix.js
```

#### Issue: "Cannot find module" errors

**Solution:**
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### Issue: Database connection errors in tests

**Solution:**
```bash
# Update DATABASE_URL in backend/.env
DATABASE_URL="postgresql://username:password@localhost:5432/hospital_db_test?schema=public"

# Create test database
createdb hospital_db_test

# Run migrations
cd backend
npx prisma migrate deploy
```

#### Issue: Tests timing out

**Solution:**
```javascript
// Increase timeout in jest.config.js or vitest.config.ts
testTimeout: 30000  // 30 seconds
```

#### Issue: ESLint fails after auto-fix

**Solution:**
```bash
# Run fix multiple times
node testspirit-fix.js
node testspirit-fix.js

# Manually review remaining issues
cd backend
npm run lint
```

#### Issue: Prisma validation fails

**Solution:**
```bash
cd backend
npx prisma format        # Format schema
npx prisma validate      # Check for errors
npx prisma generate      # Regenerate client
```

### Debug Mode

Run TestSpirit with verbose output:

```bash
# Linux/Mac
DEBUG=* ./testspirit-run.sh

# Windows
$env:DEBUG="*"; .\testspirit-run.ps1
```

### Log Analysis

```bash
# View specific log
cat logs/testspirit/backend-tests.log

# Search for errors
grep -i "error" logs/testspirit/*.log

# View summary
cat logs/testspirit/summary.json | jq .
```

### Getting Help

1. **Check Logs**: Review `logs/testspirit/summary.json`
2. **Run Auto-Fix**: Execute `node testspirit-fix.js`
3. **GitHub Issues**: Report bugs on repository
4. **Documentation**: Review this README

---

## 📈 Best Practices

### Writing Tests

#### ✅ DO
- Write tests before code (TDD)
- Use descriptive test names
- Test edge cases and error paths
- Mock external dependencies
- Keep tests isolated and independent
- Use setup/teardown hooks properly

#### ❌ DON'T
- Write tests that depend on execution order
- Hard-code test data
- Skip error case testing
- Test implementation details
- Use real database in unit tests

### Running Tests

#### Development
```bash
# Watch mode for rapid feedback
npm run test:watch
```

#### Before Commit
```bash
# Run full suite
./testspirit-run.sh
```

#### Before Pull Request
```bash
# Fix issues first
node testspirit-fix.js

# Then run full suite
./testspirit-run.sh
```

### Code Quality

1. **Always run auto-fix before committing**
2. **Maintain 70%+ test coverage**
3. **Fix security vulnerabilities promptly**
4. **Keep dependencies up-to-date**
5. **Validate Prisma schema after changes**

---

## 📄 License

This project is part of the Hospital DBS system. See main README.md for license information.

---

## 🙏 Acknowledgments

- **Jest**: Backend testing framework
- **Vitest**: Frontend testing framework
- **ESLint**: Code quality tool
- **Prettier**: Code formatter
- **Prisma**: Database ORM
- **GitHub Actions**: CI/CD platform

---

## 📞 Support

For issues or questions:
- **GitHub Issues**: Report bugs and feature requests
- **Documentation**: Check main `README.md`
- **CI/CD Logs**: Review GitHub Actions output

---

**TestSpirit Version**: 1.0.0  
**Last Updated**: November 2025  
**Maintainer**: Hospital DBS Team
