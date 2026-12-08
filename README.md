# TaskFlow – Automated DevOps Pipeline

[![TaskFlow CI/CD Pipeline](https://github.com/Samcode2006/devops-pipeline/actions/workflows/taskflow-cicd.yml/badge.svg)](https://github.com/Samcode2006/devops-pipeline/actions/workflows/taskflow-cicd.yml)

**TaskFlow** is an end-to-end automated DevOps pipeline built for a React and Vite Task Management Dashboard. Every `push` and `pull_request` to `main` triggers a sequential, fail-fast **GitHub Actions** workflow that enforces static code quality with **ESLint**, validates user workflows in headless Chromium using **Playwright**, and packages and smoke-tests an **Nginx** production container using **Podman**.

## Features

- Add tasks with `low`, `medium`, or `high` priority
- Toggle task completion, edit inline, and delete tasks
- Filter by `All`, `Active`, or `Completed` tabs and search by title
- Persist tasks in `localStorage` (`taskflow_tasks_v1`)
- Display build SHA via `VITE_BUILD_SHA`

## Tech Stack

- **Frontend:** React 18, Vite 5, CSS
- **Static Code Analysis:** ESLint 10 (`eslint.config.js`)
- **E2E Browser Testing:** Playwright (`playwright.config.js`, `tests/taskflow.spec.js`)
- **Unit Testing:** Vitest + React Testing Library (`src/App.test.jsx`)
- **Containerization:** Podman (`Containerfile` multi-stage build)
- **CI/CD Automation:** GitHub Actions (`.github/workflows/taskflow-cicd.yml`)

---

## How the CI/CD Pipeline Works

Every `push` or `pull_request` to the `main` branch automatically triggers `.github/workflows/taskflow-cicd.yml`. The pipeline runs **3 sequential jobs** linked with `needs:` dependencies so that any failure immediately halts downstream stages:

```text
Push / PR to main
       │
       ▼
1. code-quality (ESLint)
       │  passes (0 errors, 0 warnings)
       ▼
2. automated-testing (Playwright E2E)
       │  passes (builds app, serves on :4173, runs Chromium E2E)
       ▼
3. containerize-and-verify (Podman)
       │  builds Containerfile, runs on :8080, verifies curl -f http://localhost:8080
       ▼
   Pipeline Passed
```

### Stage 1: `code-quality` (Static Analysis)
- Checks out the repository and sets up Node.js 20 with npm caching.
- Installs dependencies cleanly via `npm ci`.
- Runs `npm run lint` (`eslint . --max-warnings 0`).
- **Gate:** If any lint error or warning is found, the pipeline stops here and skips testing and containerization.

### Stage 2: `automated-testing` (Playwright E2E)
- Runs only after `code-quality` succeeds (`needs: code-quality`).
- Installs dependencies and downloads Playwright's Chromium browser (`npx playwright install --with-deps chromium`).
- Runs `npm run test:e2e`, which automatically executes `npm run build && npm run preview -- --port 4173` (configured in `playwright.config.js`) and runs `tests/taskflow.spec.js` to verify adding, completing, filtering, `localStorage` persistence across reloads, and deleting tasks.
- Uploads `playwright-report/` as a workflow artifact (`if: always()`) for debugging.
- **Gate:** If any browser assertion fails, the pipeline stops before building the container.

### Stage 3: `containerize-and-verify` (Podman Build & HTTP Check)
- Runs only after `automated-testing` succeeds (`needs: automated-testing`).
- Builds a production container image using `Containerfile`:
  - **Stage 1 (`node:20-alpine`):** Installs dependencies and builds the Vite static bundle (`dist/`).
  - **Stage 2 (`nginx:alpine`):** Copies `dist/` into `/usr/share/nginx/html` and exposes port `80`.
- Starts the container on port `8080:80` and verifies it serves HTTP 200 with `curl -f http://localhost:8080`.
- Cleans up the container (`podman rm -f taskflow-container || true`) with `if: always()`.

---

## Local Commands

```powershell
# Install dependencies
npm ci

# Start development server
npm run dev

# Run ESLint (0 warnings allowed)
npm run lint

# Run Vitest unit tests
npx vitest run

# Run Playwright E2E tests (builds & serves on port 4173)
npm run test:e2e

# Build production bundle
npm run build
```

## Local Podman Commands

```powershell
# Build container image
podman build -t taskflow-app:latest -f Containerfile .

# Run container on port 8080
podman run -d --name taskflow-container -p 8080:80 taskflow-app:latest

# Check running containers & verify HTTP response
podman ps
curl -f http://localhost:8080
```

## Pipeline Failure Demo

To demonstrate the pipeline halting on a failed quality gate:
1. Add an unused lowercase variable inside `App()` in `src/App.jsx`:
   ```jsx
   const unusedDemoVar = 'trigger-eslint-failure';
   ```
2. Commit and push to `main`.
3. In GitHub Actions, `code-quality` fails on `no-unused-vars`, and `automated-testing` and `containerize-and-verify` are skipped.
4. Remove the line, commit, and push again to restore a passing pipeline.
