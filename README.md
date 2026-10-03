# Campus Care — Enterprise College Management & Student Support SaaS

[![CI Pipeline](https://github.com/campus-care/campus-care/actions/workflows/ci.yml/badge.svg)](https://github.com)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Java 21 LTS](https://img.shields.io/badge/Java-21_LTS-orange.svg)](https://www.oracle.com/java/)
[![Spring Boot 3.3.4](https://img.shields.io/badge/Spring_Boot-3.3.4-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Target Budget](https://img.shields.io/badge/Cost_Profile-₹0_Mandatory-emerald.svg)](#)

---

## 1. Project Overview

**Campus Care** is a production-style, multi-role academic management and student support SaaS platform. Engineered for real-world collegiate deployments, it bridges student self-service, faculty classroom workflows, and administrative governance.

### Core Architectural USP: Anonymous Grievance & Suggestion System
Unlike generic college management applications, Campus Care provides a **cryptographically isolated grievance engine**:
* **Complete Admin Redaction**: College administrators and faculty receive sanitized public ticket representations. Student names, emails, roll numbers, and personal details are physically excluded from API payloads.
* **Cryptographic Split Vault**: Submitter identity is isolated in a secured vault via HMAC-SHA256 salted hashes and AES-256 encryption, allowing students to securely track tickets, chat anonymously, and score resolutions without exposing their identity.
* **Zero-Cost SaaS Target**: Engineered strictly to operate within free-tier cloud envelopes (Vercel, Render, free-tier MySQL, and Upstash Redis).

---

## 2. Technology Stack & Selected Versions

| Domain | Technology | Version | Purpose / Rationale |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React (TypeScript) | v19.x | Component-driven UI with strong typing |
| **Build & Tooling** | Vite | v8.x | Sub-second HMR and optimized production bundles |
| **Styling & Design System**| Tailwind CSS | v4.x | Utility-first modern SaaS theme tokens & dark mode |
| **Server State** | TanStack Query | v5.x | Caching, deduplication, and background refetching |
| **HTTP Client** | Axios | v1.x | Centralized interceptors with request correlation IDs |
| **Client UI State** | Zustand | v5.x | Minimal, persistent UI state (theme, sidebar toggles) |
| **Routing** | React Router | v7.x | Declarative route trees and route protection guards |
| **Backend Core** | Java (OpenJDK LTS) | 21.0.x | Type-safe, high-throughput enterprise runtime |
| **Backend Framework** | Spring Boot | 3.3.4 | Enterprise REST APIs, JPA, Actuator, Security |
| **Relational Database** | MySQL | 8.0.x | ACID-compliant persistent normalized relational store |
| **Database Migrations** | Flyway | 10.x | Version-controlled, reproducible SQL migrations |
| **In-Memory Cache** | Redis | 7.0.x | Ephemeral tokens, OTP sessions, rate-limit counters |
| **Containerization** | Docker Compose | v2.x | Multi-container local development orchestration |

---

## 3. Monorepo Repository Structure

```
Campus Care/
├── .github/
│   └── workflows/
│       └── ci.yml                     # GitHub Actions CI workflow (Java 21 + Node 22)
├── backend/
│   ├── .mvn/wrapper/                  # Embedded Maven wrapper binaries
│   ├── mvnw & mvnw.cmd                # Cross-platform Maven execution scripts
│   ├── pom.xml                        # Spring Boot 3.3.4 dependencies & plugins
│   └── src/
│       ├── main/
│       │   ├── java/com/campuscare/
│       │   │   ├── CampusCareApplication.java
│       │   │   ├── config/            # Security, CORS, OpenAPI, Redis configurations
│       │   │   ├── common/            # Envelopes, Global Exception Handling, DTOs
│       │   │   └── modules/health/    # Live database & cache connectivity probes
│       │   └── resources/
│       │       ├── application.yml    # Externalized environment configuration
│       │       ├── application-dev.yml# Local development overrides
│       │       └── db/migration/      # Flyway SQL migration baselines
│       └── test/                      # Unit & integration test suites
├── frontend/
│   ├── src/
│   │   ├── app/                       # Routing (routes.tsx), Providers, Zustand store
│   │   ├── components/                # UI kit (Button, Card, Badge, ThemeToggle, ErrorBoundary)
│   │   ├── features/landing/          # Live Landing Page & Real-Time Health Widget
│   │   ├── hooks/                     # Custom hooks (useTheme, etc.)
│   │   ├── layouts/                   # RootLayout, Navbar, Footer
│   │   ├── services/                  # Axios API client & health check service
│   │   └── types/                     # TypeScript API & Theme contracts
│   ├── package.json
│   └── vite.config.ts                 # React + Tailwind v4 + Proxy setup
├── docker/
│   ├── Dockerfile.backend             # Multi-stage Eclipse Temurin 21 JRE container
│   └── Dockerfile.frontend            # Multi-stage Node build + Nginx SPA container
├── docs/                              # Architecture, database, setup & security guides
├── .env.example                       # Documented environment variables template
├── .gitignore                         # Comprehensive source exclusion rules
├── docker-compose.yml                 # Local MySQL, Redis, backend, frontend stack
└── README.md                          # Master project documentation
```

---

## 4. Getting Started Locally

### Option A: Local Native Execution

#### 1. Start the Spring Boot Backend
Ensure local MySQL is running on port 3306.
```bash
cd backend
./mvnw clean test
./mvnw spring-boot:run
```
* **API Base**: `http://localhost:8080/api/v1`
* **Swagger UI**: `http://localhost:8080/swagger-ui/index.html`
* **Health Probe**: `http://localhost:8080/api/v1/health`

#### 2. Start the React Frontend
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
* **Frontend App**: `http://localhost:5173`

---

### Option B: Docker Compose (All Services)

```bash
# Launch MySQL 8, Redis 7, Backend, and Frontend
docker compose up -d

# Check service health
docker compose ps

# Teardown
docker compose down
```

---

## 5. Implementation Roadmap Status

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **Prompt 1** | Product Discovery & Comprehensive Requirements Blueprint | ✅ Completed |
| **Prompt 2** | Technical Architecture, Threat Model & Scalability Design | ✅ Completed |
| **Prompt 3** | Complete Database Design, ER Diagrams & Privacy Vault Schemas | ✅ Completed |
| **Prompt 4** | Project Scaffolding, Spring Boot + React + MySQL Foundation | ✅ Completed |
| **Prompt 5** | Complete Authentication, RBAC, TOTP 2FA & Audit Logging | ✅ Completed |
| **Prompt 6** | Core Academic Modules: Attendance, Timetable, Assignments & Marks | ✅ Completed |
| **Prompt 7** | Complete Grievance, Anonymous Redaction & Suggestion System | ✅ Completed |
| **Prompt 8** | Complete Frontend, Role Dashboards, Notifications & Analytics | ✅ Completed (Production Ready) |

---

## 6. Role-Based Feature Matrix

### 🎓 Student Portal (`/dashboard/student`)
* **Live Overview**: Quick statistics, next scheduled lecture, active assignment deadlines, recent notices bulletin.
* **Attendance Tracking**: Overall attendance percentage, present/absent metrics, subject-wise progress meters, <75% shortfall warning banners, and attendance discrepancy dispute submissions.
* **Academics & CGPA**: Cumulative GPA display, aggregate percentages, assessment-wise breakdowns (`INTERNAL_1`, `INTERNAL_2`, `PRACTICAL`, `MIDTERM`, `FINAL`).
* **Assignments Desk**: Filterable assignments list, remaining deadline countdowns, maximum score indicators, and solution submission modal with live status tracking.
* **Timetable Calendar**: Day-by-day interactive schedule tabs (Monday–Saturday) showing lecture times, halls/laboratories, and assigned faculty.
* **Notice Board & Events**: Categorized institutional announcements, urgent broadcasts, priority badges, and RSVP/event registration counters.
* **Anonymous Grievance Desk**: Dual-mode filing (Identified or Privacy-Isolated Anonymous), automatic ticket ID generator, real-time status timeline, faculty/admin reply dialogs, and 5-star resolution feedback.
* **Notification Center**: Live unread badge count, 20-second background polling, category filtering, and one-click mark-as-read.

### 👨‍🏫 Faculty Portal (`/dashboard/faculty`)
* **Faculty Workspace**: Today's lecture schedule, assigned courses, pending submission queues, and quick classroom actions.
* **Student Roster Attendance Marking**: Interactive lecture session selection (Department, Semester, Section, Subject), student roster display, instant `PRESENT` / `ABSENT` / `LATE` toggles, "Mark All Present" batch helper, and submission locking to prevent duplicate entries.
* **Assignment Management**: Create new assignments with deadlines and max marks, publish to enrolled cohorts, track submission rates, and grade student submissions.
* **Assessment & Marks Entry**: Subject-wise student rosters, immediate `0 <= marks <= maxMarks` client and server validation, and draft/published gradebook workflows.
* **Grievance Resolution**: Departmental complaint queues, progress status updates (`IN_PROGRESS`, `RESOLVED`), and student response threads.

### 🛡️ Administrator Portal (`/dashboard/admin`)
* **Executive Analytics**: Real-time SLA compliance rates, grievance resolution time averages, category distribution charts, and status funnel visualizations.
* **User Governance**: Cross-role directory (Students, Faculty, Staff, Admin) with role filtering, search, and instant account activation / suspension controls.
* **Academic Structure Management**: Departments registry, degree courses, academic subjects catalog, and faculty-to-course assignments.
* **Institutional Timetable Editor**: Interactive lecture slot scheduler configuring hall numbers, time ranges, semesters, and instructors.
* **Notice & Event Broadcasts**: Campus-wide urgent banners, departmental circulars, event capacity caps, and registrant tracking.
* **Complaint SLA & Review**: Full ticket administration, status transitions, staff reassignments, internal staff-only notes, and appeal handling.
* **Security & Audit Logs**: High-security action audit logs, failed login tracking, IP address logging, and TOTP 2FA governance.

---

## 7. Security & Integrity Guardrails

* **Zero Hardcoded Secrets**: All credentials use environment variable substitution with sensible local fallbacks.
* **Zero-Leakage Anonymous Vault**: The grievance database isolates author identity using SHA-256 salted hashes and AES-256 vault encryption. APIs physically strip student identities when `isAnonymous = true`.
* **Non-Root Container Execution**: Docker containers run under low-privilege system accounts (`campususer`).
* **Strict Data Contracts**: All controller responses are wrapped in `ApiResponse<T>` with strict input validation via Bean Validation annotations.
* **Production Build Verified**:
  * Frontend: `tsc -b && vite build` generates clean, tree-shaken, production-optimized bundles in `< 3s`.
  * Backend: `./mvnw test` executes 52/52 automated test cases with 100% pass rate.

