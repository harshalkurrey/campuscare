# Campus Care — Local Development & Setup Guide

This document provides step-by-step instructions to run the **Campus Care** platform locally on your machine.

---

## Prerequisites

1. **Java**: JDK 21 LTS (`java -version` should report `21.x`).
2. **Node.js**: v20+ or v22+ LTS (`node -v` and `npm -v`).
3. **Database**: MySQL 8.0+ running on port `3306` (or Docker).
4. **Cache**: Redis 7.0+ running on port `6379` (optional for local dev; backend degrades gracefully if offline).
5. **Git**: Version 2.40+.

---

## Quick Start (Local Native)

### 1. Database Setup
Ensure your local MySQL service is active. The application will automatically create the database `campuscare_db` if it does not exist:
```bash
# Verify MySQL is running on port 3306
netstat -ano | findstr 3306
```

### 2. Backend Setup (Spring Boot)
Open a terminal in the `backend/` directory:
```bash
cd backend

# Run automated tests
./mvnw clean test

# Start the Spring Boot application (dev profile by default)
./mvnw spring-boot:run
```
The backend API will start on: `http://localhost:8080`.
* **Swagger/OpenAPI Documentation**: `http://localhost:8080/swagger-ui/index.html`
* **Health Check Probe**: `http://localhost:8080/api/v1/health`

### 3. Frontend Setup (React + Vite)
Open a separate terminal in the `frontend/` directory:
```bash
cd frontend

# Install dependencies (first time only)
npm install

# Start Vite development server
npm run dev
```
The frontend will start on: `http://localhost:5173`.
Vite is pre-configured with a reverse proxy routing `/api/*` requests directly to `http://localhost:8080`.

---

## Quick Start (Docker Compose)

If Docker and Docker Compose are installed:
```bash
# Start all services (MySQL, Redis, Backend, Frontend)
docker compose up -d

# View consolidated logs
docker compose logs -f

# Teardown containers
docker compose down
```

---

## Environment Variables

Copy `.env.example` to `.env` in the root directory if customizing ports, credentials, or secrets:
```bash
cp .env.example .env
```
Default fallbacks are tailored for immediate zero-config local execution.
