#!/usr/bin/env node

/**
 * TestSpirit Auto-Fix Script
 * Automatically fixes ESLint issues, Prettier formatting, and TypeScript soft fixes
 * Cleans unused imports, unused vars, and basic code smells
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const ROOT_DIR = __dirname;
const BACKEND_DIR = path.join(ROOT_DIR, 'backend');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');
const LOG_DIR = path.join(ROOT_DIR, 'logs', 'testspirit');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

// Utility functions
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logInfo(message) {
  log(`[INFO] ${message}`, 'blue');
}

function logSuccess(message) {
  log(`[SUCCESS] ${message}`, 'green');
}

function logWarning(message) {
  log(`[WARNING] ${message}`, 'yellow');
}

function logError(message) {
  log(`[ERROR] ${message}`, 'red');
}

function printHeader(title) {
  console.log('');
  log('============================================================', 'cyan');
  log(`  ${title}`, 'cyan');
  log('============================================================', 'cyan');
}

function checkDirectory(dir) {
  if (!fs.existsSync(dir)) {
    logWarning(`Directory not found: ${dir}`);
    return false;
  }
  return true;
}

function runCommand(command, dir, description) {
  try {
    logInfo(description);
    process.chdir(dir);
    execSync(command, { stdio: 'inherit' });
    return true;
  } catch (error) {
    logError(`${description} failed`);
    return false;
  } finally {
    process.chdir(ROOT_DIR);
  }
}

// Create log directory
function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

// Fix backend code
function fixBackend() {
  printHeader('FIXING BACKEND CODE');

  if (!checkDirectory(BACKEND_DIR)) {
    logWarning('Skipping backend fixes');
    return true;
  }

  let success = true;

  // Install dependencies if node_modules doesn't exist
  const backendNodeModules = path.join(BACKEND_DIR, 'node_modules');
  if (!fs.existsSync(backendNodeModules)) {
    logInfo('Installing backend dependencies...');
    success = runCommand('npm install', BACKEND_DIR, 'Installing dependencies');
    if (!success) return false;
  }

  // Run ESLint with auto-fix
  logInfo('Running ESLint auto-fix on backend...');
  runCommand(
    'npx eslint . --ext .ts,.tsx,.js,.jsx --fix --max-warnings=0',
    BACKEND_DIR,
    'ESLint auto-fix'
  );

  // Run Prettier formatting
  logInfo('Running Prettier formatting on backend...');
  runCommand(
    'npx prettier --write "**/*.{ts,tsx,js,jsx,json,md,yml,yaml}"',
    BACKEND_DIR,
    'Prettier formatting'
  );

  // Remove unused imports (using ESLint)
  logInfo('Removing unused imports from backend...');
  runCommand(
    'npx eslint . --ext .ts,.tsx --fix --rule "no-unused-vars: error" --rule "@typescript-eslint/no-unused-vars: error"',
    BACKEND_DIR,
    'Removing unused imports'
  );

  logSuccess('Backend code fixes completed');
  return true;
}

// Fix frontend code
function fixFrontend() {
  printHeader('FIXING FRONTEND CODE');

  if (!checkDirectory(FRONTEND_DIR)) {
    logWarning('Skipping frontend fixes');
    return true;
  }

  let success = true;

  // Install dependencies if node_modules doesn't exist
  const frontendNodeModules = path.join(FRONTEND_DIR, 'node_modules');
  if (!fs.existsSync(frontendNodeModules)) {
    logInfo('Installing frontend dependencies...');
    success = runCommand('npm install', FRONTEND_DIR, 'Installing dependencies');
    if (!success) return false;
  }

  // Run ESLint with auto-fix
  logInfo('Running ESLint auto-fix on frontend...');
  runCommand(
    'npx eslint . --ext .ts,.tsx,.js,.jsx --fix --max-warnings=0',
    FRONTEND_DIR,
    'ESLint auto-fix'
  );

  // Run Prettier formatting
  logInfo('Running Prettier formatting on frontend...');
  runCommand(
    'npx prettier --write "**/*.{ts,tsx,js,jsx,json,md,css,scss,html}"',
    FRONTEND_DIR,
    'Prettier formatting'
  );

  // Remove unused imports (using ESLint)
  logInfo('Removing unused imports from frontend...');
  runCommand(
    'npx eslint . --ext .ts,.tsx --fix --rule "no-unused-vars: error" --rule "@typescript-eslint/no-unused-vars: error"',
    FRONTEND_DIR,
    'Removing unused imports'
  );

  logSuccess('Frontend code fixes completed');
  return true;
}

// Fix package.json formatting
function fixPackageJson() {
  printHeader('FIXING PACKAGE.JSON FILES');

  const packageFiles = [
    path.join(ROOT_DIR, 'package.json'),
    path.join(BACKEND_DIR, 'package.json'),
    path.join(FRONTEND_DIR, 'package.json'),
  ];

  packageFiles.forEach((filePath) => {
    if (fs.existsSync(filePath)) {
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(content);
        const formatted = JSON.stringify(parsed, null, 2) + '\n';
        fs.writeFileSync(filePath, formatted);
        logSuccess(`Formatted: ${path.relative(ROOT_DIR, filePath)}`);
      } catch (error) {
        logWarning(`Could not format: ${path.relative(ROOT_DIR, filePath)}`);
      }
    }
  });
}

// Fix Prisma schema formatting
function fixPrismaSchema() {
  printHeader('FIXING PRISMA SCHEMA');

  const prismaSchemaPath = path.join(BACKEND_DIR, 'prisma', 'schema.prisma');

  if (!fs.existsSync(prismaSchemaPath)) {
    logWarning('Prisma schema not found, skipping');
    return true;
  }

  try {
    process.chdir(BACKEND_DIR);
    logInfo('Formatting Prisma schema...');
    execSync('npx prisma format', { stdio: 'inherit' });
    logSuccess('Prisma schema formatted');
    return true;
  } catch (error) {
    logError('Prisma schema formatting failed');
    return false;
  } finally {
    process.chdir(ROOT_DIR);
  }
}

// Clean build artifacts
function cleanBuildArtifacts() {
  printHeader('CLEANING BUILD ARTIFACTS');

  const artifactDirs = [
    path.join(BACKEND_DIR, 'dist'),
    path.join(BACKEND_DIR, 'build'),
    path.join(FRONTEND_DIR, 'dist'),
    path.join(FRONTEND_DIR, 'build'),
    path.join(BACKEND_DIR, 'coverage'),
    path.join(FRONTEND_DIR, 'coverage'),
  ];

  artifactDirs.forEach((dir) => {
    if (fs.existsSync(dir)) {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
        logSuccess(`Cleaned: ${path.relative(ROOT_DIR, dir)}`);
      } catch (error) {
        logWarning(`Could not clean: ${path.relative(ROOT_DIR, dir)}`);
      }
    }
  });
}

// Fix line endings (convert CRLF to LF for consistency)
function fixLineEndings() {
  printHeader('FIXING LINE ENDINGS');

  logInfo('Converting CRLF to LF for shell scripts...');

  const scriptFiles = [
    path.join(ROOT_DIR, 'testspirit-run.sh'),
    path.join(ROOT_DIR, 'testspirit-fix.js'),
  ];

  scriptFiles.forEach((filePath) => {
    if (fs.existsSync(filePath)) {
      try {
        let content = fs.readFileSync(filePath, 'utf8');
        content = content.replace(/\r\n/g, '\n');
        fs.writeFileSync(filePath, content);
        logSuccess(`Fixed: ${path.relative(ROOT_DIR, filePath)}`);
      } catch (error) {
        logWarning(`Could not fix: ${path.relative(ROOT_DIR, filePath)}`);
      }
    }
  });
}

// Verify fixes
function verifyFixes() {
  printHeader('VERIFYING FIXES');

  let allPassed = true;

  // Check backend
  if (checkDirectory(BACKEND_DIR)) {
    try {
      process.chdir(BACKEND_DIR);
      logInfo('Verifying backend lint...');
      execSync('npm run lint', { stdio: 'pipe' });
      logSuccess('Backend lint passed');
    } catch (error) {
      logWarning('Backend still has lint issues');
      allPassed = false;
    } finally {
      process.chdir(ROOT_DIR);
    }
  }

  // Check frontend
  if (checkDirectory(FRONTEND_DIR)) {
    try {
      process.chdir(FRONTEND_DIR);
      logInfo('Verifying frontend lint...');
      execSync('npm run lint', { stdio: 'pipe' });
      logSuccess('Frontend lint passed');
    } catch (error) {
      logWarning('Frontend still has lint issues');
      allPassed = false;
    } finally {
      process.chdir(ROOT_DIR);
    }
  }

  return allPassed;
}

// Generate fix report
function generateReport(startTime) {
  printHeader('FIX SUMMARY');

  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  console.log('');
  console.log(`Total Duration: ${duration}s`);
  console.log('');
  logSuccess('TestSpirit Auto-Fix completed!');
  console.log('');
  logInfo('Next steps:');
  console.log('  1. Review changes with: git diff');
  console.log('  2. Run tests with: npm test (in backend/frontend)');
  console.log('  3. Run full TestSpirit with: ./testspirit-run.sh');
  console.log('');

  // Save report
  const report = {
    timestamp: new Date().toISOString(),
    duration_seconds: parseFloat(duration),
    fixes_applied: [
      'ESLint auto-fix',
      'Prettier formatting',
      'Unused imports removal',
      'Package.json formatting',
      'Prisma schema formatting',
      'Build artifacts cleanup',
      'Line ending normalization',
    ],
  };

  const reportPath = path.join(LOG_DIR, 'fix-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  logInfo(`Fix report saved to: ${reportPath}`);
}

// Main execution
function main() {
  const startTime = Date.now();

  printHeader('TESTSPIRIT AUTO-FIX - Hospital DBS');
  logInfo('Starting automated code fixes...');
  logInfo(`Timestamp: ${new Date().toISOString()}`);

  // Ensure log directory exists
  ensureLogDir();

  // Run all fixes
  fixBackend();
  fixFrontend();
  fixPackageJson();
  fixPrismaSchema();
  cleanBuildArtifacts();
  fixLineEndings();

  // Verify fixes
  const verified = verifyFixes();

  // Generate report
  generateReport(startTime);

  // Exit
  if (verified) {
    process.exit(0);
  } else {
    logWarning('Some issues remain. Please review manually.');
    process.exit(0); // Don't fail, as auto-fix is best-effort
  }
}

// Execute main function
main();
