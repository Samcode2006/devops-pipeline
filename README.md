# TaskFlow – Automated DevOps Pipeline

A React + Vite task management dashboard paired with an automated DevOps pipeline using **GitHub**, **ESLint**, **Playwright**, **Podman**, and **GitHub Actions**.

## Architecture Flow

```text
Code Push / PR -> GitHub -> GitHub Actions -> ESLint -> Playwright E2E -> Vite Production Build -> Podman Build & Run -> HTTP Verification
```

## Features

- Create tasks with `low`, `medium`, or `high` priority
- Toggle task completion, edit inline, and delete tasks
- Filter by `All`, `Active`, or `Completed` tabs and search by title
- Persist tasks in `localStorage` (`taskflow_tasks_v1`)
- Display build SHA via `VITE_BUILD_SHA`

## Tech Stack

- **Frontend:** React 18, Vite 5, CSS
- **Static Analysis:** ESLint 10 (`eslint.config.js`)
- **Unit Testing:** Vitest + React Testing Library (`src/App.test.jsx`)
- **E2E Testing:** Playwright (`tests/taskflow.spec.js`)
- **Containerization:** Podman (`Containerfile`, multi-stage Node 20 Alpine -> Nginx Alpine)
- **CI/CD:** GitHub Actions (`.github/workflows/taskflow-cicd.yml`)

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

## Containerization (Podman)

```powershell
# Build image
podman build -t taskflow-app:latest -f Containerfile .

# Run container on port 8080
podman run -d --name taskflow-container -p 8080:80 taskflow-app:latest

# Verify HTTP response
curl http://localhost:8080
```

## Pipeline Failure Demo

To verify the quality gate blocks broken code:
1. Introduce an unused variable in `src/App.jsx` (or break a test in `tests/taskflow.spec.js`).
2. Push to a branch or open a Pull Request.
3. Observe the `ESLint, Playwright E2E & Vite Build` job fail in GitHub Actions, preventing `Podman Build & HTTP Verification` from running.
4. Revert the change and push again to see the pipeline pass.
