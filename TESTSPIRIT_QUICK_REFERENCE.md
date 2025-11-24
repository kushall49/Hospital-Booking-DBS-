# 🚀 TestSpirit Quick Reference

## 📋 One-Liners

```powershell
# Windows - Run everything
.\testspirit-run.ps1

# Windows - Fix everything
node testspirit-fix.js

# Linux/Mac - Run everything
./testspirit-run.sh

# Linux/Mac - Fix everything
./testspirit-fix.js
```

## ⌨️ VS Code Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl+Alt+T` | Run TestSpirit |
| `Ctrl+Alt+F` | Auto-Fix Code |
| `Ctrl+Shift+T` | Backend Tests |
| `Ctrl+Shift+F` | Frontend Tests |

## 📦 Installation

```bash
# Step 1: Backend
cd backend && npm install

# Step 2: Frontend
cd ../frontend && npm install

# Step 3: Done!
```

## 🧪 Testing

```bash
# Backend
cd backend
npm test                # Run tests
npm run test:watch      # Watch mode
npm run test:coverage   # With coverage

# Frontend
cd frontend
npm test               # Run tests
npm run test:watch     # Watch mode
npm run test:ui        # Visual UI
```

## 🎨 Code Quality

```bash
# Lint + Format
npm run lint           # Check
npm run lint:fix       # Fix
npm run format         # Format

# Auto-fix everything
node testspirit-fix.js
```

## 🔒 Security

```bash
cd backend
npm run audit          # Security scan
npm run validate       # Prisma validation
```

## 📊 View Results

```bash
# Summary
cat logs/testspirit/summary.json

# Detailed logs
cat logs/testspirit/backend-tests.log
cat logs/testspirit/frontend-tests.log
```

## 🤖 Copilot Commands

```
/run-testspirit                    # Full suite
/fix-testspirit                    # Auto-fix
/analyze-errors                    # Error analysis
/generate-tests backend <file>     # Generate backend tests
/generate-tests frontend <file>    # Generate frontend tests
```

## 🔧 Troubleshooting

```powershell
# Clean install
rm -rf node_modules package-lock.json
npm install

# Permissions (Linux/Mac)
chmod +x testspirit-run.sh testspirit-fix.js

# Execution policy (Windows)
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## 📁 Key Files

| File | Purpose |
|------|---------|
| `testspirit-run.ps1` | Windows test runner |
| `testspirit-run.sh` | Linux/Mac test runner |
| `testspirit-fix.js` | Auto-fix script |
| `TESTSPIRIT_README.md` | Full documentation |
| `TESTSPIRIT_SETUP.md` | Setup guide |
| `COPILOT_COMMANDS.md` | Copilot commands |
| `logs/testspirit/summary.json` | Test results |

## ✅ Pre-Commit Checklist

1. ✅ `node testspirit-fix.js` - Auto-fix
2. ✅ `.\testspirit-run.ps1` - Run tests
3. ✅ Review logs in `logs/testspirit/`
4. ✅ Fix any remaining issues
5. ✅ Commit changes

## 🎯 Common Tasks

### Add a new test
```bash
# Backend
touch backend/src/__tests__/unit/newTest.test.ts

# Frontend
touch frontend/src/__tests__/components/NewComponent.test.tsx
```

### Run specific test file
```bash
# Backend
cd backend
npx jest src/__tests__/unit/auth.test.ts

# Frontend
cd frontend
npx vitest src/__tests__/components/PatientCard.test.tsx
```

### Update dependencies
```bash
npm update
npm audit fix
```

### Generate coverage report
```bash
npm run test:coverage
open coverage/index.html
```

## 📈 Coverage Thresholds

Both backend and frontend require **70% coverage**:
- ✅ Lines: 70%
- ✅ Branches: 70%
- ✅ Functions: 70%
- ✅ Statements: 70%

## 🚦 CI/CD Status

Check GitHub Actions:
1. Go to **Actions** tab
2. View **TestSpirit** workflow
3. Download artifacts for logs

## 📚 Full Documentation

- **TESTSPIRIT_README.md** - Complete guide (600+ lines)
- **TESTSPIRIT_SETUP.md** - Setup instructions
- **COPILOT_COMMANDS.md** - AI commands
- **Main README.md** - Project docs

---

**Quick Start**: `npm install && .\testspirit-run.ps1`
