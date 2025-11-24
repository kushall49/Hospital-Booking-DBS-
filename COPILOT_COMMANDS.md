# 🤖 GitHub Copilot Commands for TestSpirit

This document defines custom commands for GitHub Copilot to interact with the TestSpirit testing framework in the Hospital DBS project.

## Available Commands

### `/run-testspirit`

**Description**: Executes the complete TestSpirit test suite, including backend tests, frontend tests, linting, formatting checks, security audits, and Prisma validation.

**Usage**:
```
/run-testspirit
```

**What it does**:
1. Runs backend unit and integration tests with Jest
2. Runs frontend component and integration tests with Vitest
3. Performs ESLint code quality checks
4. Validates code formatting with Prettier
5. Runs npm security audits
6. Validates Prisma database schema
7. Generates comprehensive logs and JSON summary

**Output**: 
- Logs in `logs/testspirit/`
- Summary report in `logs/testspirit/summary.json`

**Example Response**:
```
Running TestSpirit suite...

✅ Backend tests: 24 passed
✅ Frontend tests: 18 passed
✅ Linting: No issues
✅ Formatting: Correct
⚠️  Security: 2 vulnerabilities found
✅ Prisma: Valid schema

Total duration: 45.2s
View detailed logs in logs/testspirit/
```

---

### `/fix-testspirit`

**Description**: Automatically fixes common code quality issues including ESLint errors, Prettier formatting, unused imports, and basic code smells.

**Usage**:
```
/fix-testspirit
```

**What it does**:
1. Runs ESLint auto-fix on backend and frontend
2. Applies Prettier formatting to all code files
3. Removes unused imports and variables
4. Formats package.json files
5. Formats Prisma schema
6. Cleans build artifacts
7. Normalizes line endings

**Output**:
- Fixed code files
- Fix report in `logs/testspirit/fix-report.json`

**Example Response**:
```
TestSpirit Auto-Fix completed!

✅ ESLint: Fixed 12 issues
✅ Prettier: Formatted 47 files
✅ Imports: Removed 8 unused imports
✅ Prisma: Schema formatted
✅ Cleanup: Removed build artifacts

Next steps:
1. Review changes: git diff
2. Run tests: npm test
3. Commit changes: git commit -am "fix: Apply TestSpirit auto-fix"
```

---

### `/analyze-errors`

**Description**: Analyzes TestSpirit error logs and provides intelligent suggestions for fixing issues.

**Usage**:
```
/analyze-errors [log-file-path]
```

**Arguments**:
- `log-file-path` (optional): Path to specific log file. If omitted, analyzes all logs.

**What it does**:
1. Parses error messages from log files
2. Identifies common error patterns
3. Provides specific fix suggestions
4. Links to relevant documentation
5. Shows code snippets where applicable

**Examples**:
```
/analyze-errors logs/testspirit/backend-tests.log
/analyze-errors logs/testspirit/frontend-lint.log
/analyze-errors
```

**Example Response**:
```
Analyzing: logs/testspirit/backend-tests.log

Found 3 errors:

1. ❌ TypeError: Cannot read property 'id' of undefined
   Location: src/controllers/patientController.ts:45
   Suggestion: Add null check before accessing patient.id
   Fix: if (!patient) throw new AppError('Patient not found', 404);

2. ❌ Database connection timeout
   Location: src/config/db.ts:12
   Suggestion: Increase Prisma connection timeout or check DATABASE_URL
   Fix: Add 'connect_timeout=10' to DATABASE_URL query params

3. ❌ JWT secret not defined
   Location: src/config/jwt.ts:8
   Suggestion: Set JWT_ACCESS_SECRET in .env file
   Fix: JWT_ACCESS_SECRET=your_secret_key_here

Run /fix-testspirit to auto-fix formatting issues.
```

---

### `/generate-tests backend`

**Description**: Generates comprehensive unit and integration tests for backend code.

**Usage**:
```
/generate-tests backend <file-path> [test-type]
```

**Arguments**:
- `file-path` (required): Path to the backend file to generate tests for
- `test-type` (optional): Type of tests to generate (`unit`, `integration`, `e2e`, `all`)

**What it does**:
1. Analyzes the source code structure
2. Identifies functions, classes, and methods
3. Generates appropriate test cases
4. Creates test file with Jest syntax
5. Includes setup, teardown, and mock data
6. Adds edge cases and error scenarios

**Examples**:
```
/generate-tests backend src/controllers/patientController.ts
/generate-tests backend src/controllers/patientController.ts unit
/generate-tests backend src/middlewares/auth.ts integration
```

**Example Response**:
```
Generated tests for: src/controllers/patientController.ts

Created: src/__tests__/controllers/patientController.test.ts

Test cases generated:
✅ getPatients() - should return paginated patients
✅ getPatients() - should filter by search query
✅ getPatients() - should handle empty results
✅ getPatient() - should return patient by ID
✅ getPatient() - should throw 404 for invalid ID
✅ updatePatient() - should update patient data
✅ updatePatient() - should validate input
✅ deletePatient() - should soft delete patient
✅ deletePatient() - should require authorization

Total: 9 test cases
Coverage: 95% (functions), 89% (lines)

Next steps:
1. Review generated tests
2. Add custom assertions if needed
3. Run tests: cd backend && npm test
```

---

### `/generate-tests frontend`

**Description**: Generates comprehensive component and integration tests for frontend React code.

**Usage**:
```
/generate-tests frontend <file-path> [test-type]
```

**Arguments**:
- `file-path` (required): Path to the frontend file to generate tests for
- `test-type` (optional): Type of tests to generate (`component`, `integration`, `e2e`, `all`)

**What it does**:
1. Analyzes React component structure
2. Identifies props, state, and hooks
3. Generates test cases with Vitest and React Testing Library
4. Creates mock data and API responses
5. Tests user interactions and events
6. Validates accessibility

**Examples**:
```
/generate-tests frontend src/components/PatientCard.tsx
/generate-tests frontend src/pages/Dashboard.tsx component
/generate-tests frontend src/services/api.ts integration
```

**Example Response**:
```
Generated tests for: src/components/PatientCard.tsx

Created: src/components/__tests__/PatientCard.test.tsx

Test cases generated:
✅ PatientCard - should render patient information
✅ PatientCard - should display blood group badge
✅ PatientCard - should format date of birth correctly
✅ PatientCard - should call onClick when card is clicked
✅ PatientCard - should show emergency contact on hover
✅ PatientCard - should be accessible (ARIA labels)
✅ PatientCard - should handle missing optional props

Total: 7 test cases
Coverage: 100% (components), 92% (lines)

Accessibility checks: PASSED
- Proper ARIA labels
- Keyboard navigation support
- Color contrast ratio: 4.5:1

Next steps:
1. Review generated tests
2. Run tests: cd frontend && npm test
3. Check coverage: npm run test:coverage
```

---

## Additional Copilot Commands

### `/test-coverage`

**Description**: Analyzes test coverage and suggests areas that need more tests.

**Usage**:
```
/test-coverage [backend|frontend|all]
```

**Example**:
```
/test-coverage backend
```

---

### `/fix-failing-test`

**Description**: Analyzes a failing test and suggests fixes.

**Usage**:
```
/fix-failing-test <test-file> <test-name>
```

**Example**:
```
/fix-failing-test backend/src/__tests__/auth.test.ts "should login with valid credentials"
```

---

### `/security-check`

**Description**: Performs security analysis on code and suggests improvements.

**Usage**:
```
/security-check [file-path]
```

**Example**:
```
/security-check backend/src/controllers/authController.ts
```

---

### `/optimize-tests`

**Description**: Suggests optimizations for slow-running tests.

**Usage**:
```
/optimize-tests [backend|frontend]
```

**Example**:
```
/optimize-tests backend
```

---

### `/mock-data`

**Description**: Generates mock data for testing purposes.

**Usage**:
```
/mock-data <data-type> [count]
```

**Examples**:
```
/mock-data patient 5
/mock-data appointment 10
/mock-data prescription 3
```

---

### `/integration-test`

**Description**: Generates integration test for API endpoints.

**Usage**:
```
/integration-test <endpoint-path> <method>
```

**Example**:
```
/integration-test /api/v1/patients POST
```

---

## Command Aliases

For convenience, these shorter aliases are also available:

| Full Command | Alias |
|-------------|-------|
| `/run-testspirit` | `/test` |
| `/fix-testspirit` | `/fix` |
| `/analyze-errors` | `/errors` |
| `/generate-tests` | `/gen-test` |
| `/test-coverage` | `/coverage` |

---

## Best Practices

### When to Use Each Command

1. **Before committing code**: 
   ```
   /fix-testspirit
   /run-testspirit
   ```

2. **After writing new code**:
   ```
   /generate-tests backend src/new-feature.ts
   /run-testspirit
   ```

3. **When CI fails**:
   ```
   /analyze-errors
   /fix-failing-test [test-name]
   ```

4. **Before pull request**:
   ```
   /test-coverage all
   /security-check
   /run-testspirit
   ```

5. **When refactoring**:
   ```
   /generate-tests [file] all
   /run-testspirit
   ```

---

## Integration with VS Code

These Copilot commands integrate seamlessly with VS Code tasks:

- **Ctrl+Alt+T**: Runs `/run-testspirit`
- **Ctrl+Alt+F**: Runs `/fix-testspirit`
- **Ctrl+Shift+T**: Backend tests only
- **Ctrl+Shift+F**: Frontend tests only

---

## Troubleshooting

### Command not working?

1. Ensure GitHub Copilot is installed and activated
2. Check that you're in the Hospital DBS workspace
3. Verify `.github/copilot-instructions.yml` exists
4. Restart VS Code and try again

### Getting unexpected results?

1. Be specific with file paths
2. Use absolute paths when possible
3. Provide context in your prompt
4. Check that dependencies are installed

---

## Examples in Context

### Scenario 1: Adding a new controller

```
User: I just created a new DoctorController at backend/src/controllers/doctorController.ts

Copilot: /generate-tests backend src/controllers/doctorController.ts all

[Generates comprehensive tests]

Copilot: /run-testspirit

[Runs all tests to ensure everything passes]
```

### Scenario 2: Fixing lint errors

```
User: ESLint is showing errors in my code

Copilot: /fix-testspirit

[Auto-fixes linting issues]

Copilot: /analyze-errors logs/testspirit/backend-lint.log

[Shows remaining issues that need manual fixing]
```

### Scenario 3: CI pipeline failing

```
User: My GitHub Actions workflow is failing

Copilot: /analyze-errors

[Analyzes all error logs]

Copilot: Here are the issues:
1. Database connection timeout
2. Missing environment variable
3. Lint error in PatientCard.tsx

Would you like me to help fix these?

User: Yes

Copilot: /fix-testspirit

[Fixes auto-fixable issues]

Now let's address the database connection...
[Provides specific fixes for remaining issues]
```

---

## Advanced Usage

### Chaining Commands

You can chain multiple commands for complex workflows:

```
/fix-testspirit && /generate-tests backend src/new-controller.ts && /run-testspirit && /analyze-errors
```

### Custom Workflows

Create custom workflows by combining commands:

**Pre-commit workflow**:
```bash
# 1. Auto-fix code issues
/fix-testspirit

# 2. Generate missing tests
/test-coverage all
/generate-tests [files-with-low-coverage]

# 3. Run full suite
/run-testspirit

# 4. Analyze any errors
/analyze-errors
```

---

## Contributing

To add new Copilot commands:

1. Edit `.github/copilot-instructions.yml`
2. Add command definition
3. Update this documentation
4. Test with `/help` command

---

## Support

For issues with Copilot commands:
- Check TESTSPIRIT_README.md for general TestSpirit help
- Review GitHub Copilot documentation
- File an issue in the repository

---

**Last Updated**: November 2025  
**TestSpirit Version**: 1.0.0  
**Copilot Integration**: v1
