# Campus Care — Full Stack Project Blueprint

## Project Vision
Campus Care is a production-like college management platform for Students, Faculty, and Admins.

The core USP is an Anonymous Complaint & Suggestion system where students can report issues without exposing their identity to administrators, while still tracking status and communication.

**Goal:** Commercial/SaaS-level portfolio project, not a basic CRUD college project.

**Cost target:** ₹0 mandatory cost. Prefer free-tier/free student services.

## User Roles

### Student
- Profile and academic information
- Attendance
- Timetable
- Notices
- Events
- Documents
- Academic performance
- Notifications
- Anonymous complaints and suggestions
- Complaint communication and feedback
- Security/settings

### Faculty
- Dashboard
- Attendance
- Student management
- Notices
- Assignments
- Marks
- Complaints
- Timetable
- Analytics
- Leave/availability
- Student/class communication

### Admin
- User management
- Roles and permissions
- Complaint management
- Notice management
- Event management
- Attendance administration
- Analytics and reports
- Audit logs
- Departments
- Courses/subjects
- File management
- System/security settings

## Anonymous Complaint & Suggestion

### Submission
Students can submit a **Complaint** or **Suggestion** and select a category.

Example categories:
- Hostel
- Mess/Food
- Cleanliness
- Academics
- Lab/Internet
- Faculty
- Infrastructure
- Transport
- Safety
- General

### Anonymous Mode
Identity is protected from Admin users while secure internal association/audit capability is maintained.

Anonymous complaints use a Ticket ID in the Admin-facing experience.

### Status
`Submitted → Under Review → In Progress → Resolved → Closed`

Student sees:
- Current status
- Progress bar
- Timeline
- Admin response
- Reply/additional information
- Resolution feedback

### Attachments
Multiple attachments and common formats:
- Images
- Video
- Audio
- PDF
- Text
- Other validated common formats

Security:
- File type validation
- File size limits
- Filename sanitization
- Secure storage
- Malicious-file protection

### Admin Handling
Admin can:
- Change status
- Reply
- Assign department/person
- Set priority
- Add internal notes
- View activity history
- View analytics

Priority supports automatic + manual priority.

### Reopen
Student can request reopening of a resolved complaint with a required reason.

### Notifications
- In-app
- Email
- Optional browser notifications

### Feedback
After resolution:
- 1–5 rating
- Optional written feedback

## Student Features

### Dashboard
Personalized dashboard with:
- Attendance
- Notices
- Events
- Notifications
- Upcoming activities
- Quick actions
- Complaint/suggestion access

### Profile
- Full profile
- Academic information
- Contact information
- Profile photo
- Edit settings

### Attendance
- Subject-wise
- History
- Charts
- Low-attendance warning

### Notices
- View
- Search/filter
- Bookmark
- Priority notifications

### Events
- View/details
- Registration
- Reminder
- Calendar

### Timetable
- Daily/weekly
- Faculty
- Room
- Current/next class

### Documents
- Secure upload/download
- Categories
- Preview

### Academic Performance
- Marks
- Subject performance
- Semester overview
- Charts

### Notifications
Central notification center with read/unread and filters.

### Settings
Profile, password, notification preferences, privacy, security.

### Search & Activity
Global search with module filters, recent activity, login/security history, and complaint activity.

## Faculty Features

### Dashboard
Classes, students, attendance, notices, complaints, analytics.

### Attendance
Manual/bulk attendance, edit history, validation.

### Attendance Correction
`Student Request → Faculty Review → Admin Override`

### Student Management
Search/filter, academic details, attendance and performance overview.

### Notices
Create, edit, schedule, target specific class/section.

### Assignments
Upload, student submission, deadline, status.

### Marks
Enter, edit, publish, student view, analytics.

### Complaints
View, reply, manage assigned complaints, activity history.

### Timetable
Weekly timetable with room/class/upcoming class.

### Analytics
Attendance, marks, student/class performance.

### Communication
Controlled class announcements and student communication.

### Leave
Leave request, approval workflow, status/history.

### Permissions
Role + department + assigned-class based permissions.

## Admin Features

### User Management
Full CRUD, search/filter, role management.

### Roles & Permissions
RBAC + granular permissions.

### Complaint Management
Complete management with status, reply, assignment, priority, analytics, audit trail.

### Notices
Create, edit, schedule, target audience, attachments.

### Events
CRUD, registration, capacity, reminders.

### Attendance
View, correction, reports, analytics, export.

### Analytics
Complete dashboard, charts, filters, export.

### Reports
PDF, Excel/CSV, customizable reports.

### Audit Logs
Important system/admin/security actions with timestamp and actor.

### Departments
CRUD, faculty assignment, course mapping.

### Courses/Subjects
CRUD, faculty, semester, section mapping.

### File Management
Secure management, limits, cleanup, metadata.

### Admin Security
2FA, login alerts, device/session management.

### Dashboard
Configurable widgets, filters, saved preferences.

## Authentication & Security

### Registration
Email + password with OTP/email verification. College/student information can be captured according to deployment needs.

### Login
Email/ID + password, with optional 2FA.

### OTP
Used for registration, forgot password, and sensitive actions.

**Delivery:** Email initially; architecture can support SMS later.

### Password
Strong salted password hashing and secure password policy.

### Forgot Password
Email link + OTP, expiry, secure reset flow.

### Authentication
Short-lived access JWT + refresh token + secure logout + refresh-token/session revocation.

### Authorization
RBAC + granular permissions.

### 2FA
Mandatory for Admin, optional for other users.

### Brute-force Protection
Rate limiting, temporary lockout, CAPTCHA when suspicious.

### Anonymous Privacy
Identity hidden from Admin, strict backend access control, audit logging.

### API Security
Authentication, authorization, input validation, rate limiting, secure headers, CORS.

### Data Protection
HTTPS, password hashing, encryption of sensitive data where required, least-privilege DB access.

### Security Monitoring
Login history, device/session history, suspicious-login alerts, security audit events.

### Logout
Secure logout, refresh-token revocation, session termination.

## Frontend

### Stack
- React + Vite
- Tailwind CSS
- Premium modern SaaS-style UI
- Modern college ecosystem
- Fully responsive
- Light + dark + system preference

### UI System
Reusable component library and consistent design system.

Use:
- Cards
- Tables
- Charts
- Forms
- Modals
- Toasts
- Skeleton loaders
- Professional subtle animations/micro-interactions

### Forms
Client + server validation and proper error states.

### Notifications
Toast + notification center + real-time updates.

### Tables
Search, filter, sort, pagination, responsive behavior.

### States
Skeleton loading, error, empty, and offline states.

### Accessibility
Keyboard navigation, ARIA, WCAG-aware implementation.

### State/API
Appropriate local state + Zustand/Redux where needed, Axios, TanStack Query, centralized API layer.

### Routing
React Router with protected and role-based routes.

### SEO
Public-page metadata, sitemap, robots, optimized public pages.

### PWA
Not required in the current decision set.

### Performance
Lazy loading, code splitting, image optimization, caching.

## Backend & Database

### Backend
**Java + Spring Boot**

### API
REST + GraphQL where useful.

### Database
**MySQL + Redis**

MySQL stores persistent relational data.

Redis may support:
- Caching
- Temporary OTP/session data
- Rate limiting
- Other short-lived data

### Architecture
`Controller → Service → Repository → Database`

### Database
- Normalized schema
- Relationships
- Foreign keys
- Constraints
- Indexes
- Transactions where required
- Version-controlled migrations

### Validation
Frontend + backend + database constraints where appropriate.

### Error Handling
Centralized error handler, structured API errors, logging.

### Logging
Structured logs, levels, error tracking.

### Rate Limiting
Global + endpoint-specific.

### API Documentation
Swagger/OpenAPI + Postman collection.

### Testing
Unit + integration + API testing.

### Environments
Development, test, production. Use environment variables/secrets and never commit credentials.

## Deployment & DevOps

### Hosting
- Frontend: **Vercel**
- Backend: Free-tier platform
- Database: Free cloud DB + local MySQL
- Email: Free-tier email provider
- Storage: Free cloud storage

### Domain
Use default hosting URL initially. Custom domain can be added later.

### Git Workflow
Feature branches → Pull Requests → protected main.

### CI/CD
GitHub Actions + automatic deployment.

### Docker
Docker Compose for complete local development.

### Monitoring
Logs + error tracking + uptime monitoring.

### Documentation
Professional README, API docs, architecture docs, setup guide.

### Secrets
`.env`, `.gitignore`, platform secrets, secret rotation.

### Backup
Scheduled backup + restore testing.

### Production Security
HTTPS, CORS, security headers, rate limiting, validation, secure token/cookie handling.

### Cost
**₹0 mandatory cost.** Use free tiers/student benefits wherever possible.

## Overall UI Structure

### Public
- Landing
- Features
- About
- Contact
- Login
- Register

### Student
- Dashboard
- Attendance
- Timetable
- Notices
- Events
- Complaints
- Suggestions
- Documents
- Performance
- Notifications
- Profile
- Settings

### Faculty
- Dashboard
- Classes
- Students
- Attendance
- Assignments
- Marks
- Notices
- Complaints
- Timetable
- Analytics
- Leave
- Profile/Settings

### Admin
- Dashboard
- Users
- Roles/Permissions
- Complaints
- Notices
- Events
- Attendance
- Departments
- Courses
- Reports
- Analytics
- Files
- Audit Logs
- System Settings
- Security

## Build Strategy

Do not generate the entire project as one uncontrolled code dump.

Recommended sequence:

1. Requirements and project foundation
2. Architecture and tech setup
3. Database/schema
4. Authentication/security
5. Core backend modules
6. Frontend/UI modules
7. Integration/testing/security hardening
8. Deployment/documentation

Each stage must preserve previous decisions and avoid unnecessary architecture changes.

## Final Portfolio Goal

The project should demonstrate:
- Full Stack development
- Java/Spring Boot
- React
- MySQL
- Redis
- REST APIs
- GraphQL
- Authentication
- Authorization
- OTP
- JWT
- RBAC
- Anonymous complaint system
- File handling
- Notifications
- Analytics
- Testing
- Security
- Git/GitHub
- CI/CD
- Docker
- Deployment

The final result should look and behave like a serious production-style SaaS application suitable for a strong Full Stack portfolio.
