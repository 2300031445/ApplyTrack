# ApplyTrack

**Your career journey, organized.**

ApplyTrack is a full-stack job application manager for tracking opportunities, organizing interviews and seeing how your job search is progressing. It was built for the Frigga Cloud Labs Software Developer Intern Technical Assessment.

[GitHub repository](https://github.com/2300031445/ApplyTrack) · [Screenshot gallery](screenshots/README.md) · [Postman collection](ApplyTrack.postman_collection.json)

## Features

- **Accounts and profile** — Register, sign in, keep your session across refreshes, sign out and view your profile.
- **Application tracking** — Create, view, edit and delete applications. Record the company, role, status, source, job link, description and notes. Search by company or role, combine filters and use server-side sorting and pagination.
- **Interview scheduling** — Schedule multiple rounds per application, edit or delete interviews, record completion and switch between upcoming and past interviews. Meeting links and preparation notes stay with each round. Interview times display in the browser's local timezone.
- **Dashboard and analytics** — View application counts, recent applications, upcoming interviews, monthly activity, status and source breakdowns, and interview-to-offer conversion. The API calculates the statistics from each account's records.
- **Responsive workspace** — Use the application table on desktop or application cards on mobile. Forms provide validation and feedback, and deletions require confirmation.

## Technologies

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, React Router, Axios, React Context, plain CSS, Recharts, Lucide React |
| Backend | Node.js, Express, express-validator, bcryptjs, JSON Web Tokens, cookie-parser, CORS, Helmet and express-rate-limit |
| Database | MongoDB Community Server or MongoDB Atlas, with Mongoose |
| Testing | Node.js test runner, Supertest, Vitest, React Testing Library and Postman |

## Architecture

The React client calls the Express REST API through Axios service modules. React Router protects account pages, and the authentication context restores the session through `GET /api/auth/me`. Express routes validate requests before controllers run. Controllers scope data access to the signed-in user, and Mongoose manages application, interview, user and session records in MongoDB.

| Path | Responsibility |
| --- | --- |
| `client/src/` | Pages, routing, reusable components, authentication context and API services |
| `server/` | Express entry point, routes, validators, middleware, controllers and Mongoose models |
| `server/tests/` and `client/src/App.test.jsx` | API integration and frontend workflow tests |
| `screenshots/` | Desktop and mobile captures |

### Sessions, deletion and analytics

- **Sessions** — A JWT with a seven-day expiry identifies a revocable MongoDB session. Logout revokes the session and clears the HttpOnly, SameSite=Lax cookie. Production enables the Secure flag. Credentialed CORS allows one configured client origin. State-changing requests require a custom header and check the browser origin when supplied.
- **Cascade deletion** — The API marks an application as deleting, removes its interviews and then removes the application. Retries and startup can resume cleanup. Related writes are serialized within one backend process, so this implementation assumes one backend process per database.
- **Interview-to-offer conversion** — Divide the number of distinct applications with a recorded interview completion before their first recorded Offer by the number of distinct applications with at least one recorded interview completion, then multiply by 100. The schema records `completedAt` when an interview is marked complete and `firstOfferAt` the first time an application is saved as Offer. Each application counts once. The metric uses recorded events, excludes deleted records and displays an unavailable state when the denominator is zero.
- **Profile and notifications** — Settings displays a read-only profile. The header notification icon is reserved for future functionality.

## Windows setup and run instructions

Install Git, Node.js 22.12 or newer, npm and MongoDB Community Server. Start the MongoDB Windows service from Services before running the API. For Atlas, set `MONGO_URI` in `server/.env` to your cluster connection string with the target database name.

Clone the repository and configure fresh environment files in PowerShell.

```powershell
git clone https://github.com/2300031445/ApplyTrack.git
Set-Location ApplyTrack
Copy-Item client/.env.example client/.env
$applyTrackSecret = node -e 'process.stdout.write(require("node:crypto").randomBytes(48).toString("hex"))'
(Get-Content -Raw server/.env.example).Replace('replace_with_a_random_secret_at_least_32_characters', $applyTrackSecret) |
    Set-Content -Encoding ascii server/.env
```

Skip the copy and secret generation if you already have configured environment files. The examples use the local MongoDB service, the client at `http://localhost:5173` and the API at `http://localhost:5000/api`.

From the repository root, start the backend in one PowerShell terminal.

```powershell
Set-Location server
npm.cmd ci
npm.cmd run dev
```

From the repository root in a second terminal, start the frontend.

```powershell
Set-Location client
npm.cmd ci
npm.cmd run dev
```

Open [http://localhost:5173](http://localhost:5173) and register an account. Use `localhost` for both browser-facing origins so the local session cookie works. Production cookie configuration requires HTTPS and a same-site client and API deployment with the configured client origin.

## Testing

Run `npm.cmd test` from `server/` for the Supertest suite. It creates and drops a unique `applytrack_test_...` database. Set `TEST_MONGO_URI` to use a separate MongoDB server with permission to create and drop that test database. Run `npm.cmd test` and `npm.cmd run build` from `client/` for the Vitest suite and production build.

The prior local verification recorded 9 passing backend tests, 9 passing frontend tests and a successful Vite build. The Postman collection recorded 16 successful requests and 21 passing assertions in Newman. A Chrome walkthrough covered authentication, application and interview workflows, analytics, cascade deletion and responsive navigation. Atlas and hosted HTTPS verification remain pending.

## Screenshots

![ApplyTrack dashboard showing application metrics and charts](screenshots/dashboard.png)

The [screenshot gallery](screenshots/README.md) also shows sign-in, applications, interviews, analytics and the mobile application list.

## AI development experience

I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during parallel implementation to explore design choices, diagnose setup issues and review the project in five areas.

1. **Architecture exploration** — Explored how to divide responsibilities between the React client, the Express routes and controllers, and the Mongoose models.
2. **Database compatibility review** — Reviewed the local MongoDB Community Server setup and the option to configure an Atlas connection through `MONGO_URI`.
3. **Dependency analysis** — Reviewed the client and server package choices against the assessment's MERN stack requirements.
4. **Startup debugging** — Used Code0 to help reason through starting MongoDB, the Express API and the Vite client with matching environment settings.
5. **Security review** — Reviewed password hashing, session cookies and logout, request validation and ownership checks on protected resources.

The test and verification notes above document the checks performed on the implementation.

<details>
<summary>Original project specification and acceptance criteria</summary>

## 1. Project Overview

ApplyTrack is a full-stack job application management platform designed for students, fresh graduates and working professionals who want to organize their job search activities in one place.

Applying to multiple companies often involves managing different recruitment stages, interview schedules, application deadlines, job descriptions and recruiter information. Keeping this information organized across spreadsheets, emails and job portals can become difficult.

ApplyTrack addresses this problem by providing a centralized dashboard where users can manage their applications, monitor recruitment progress, schedule interviews, maintain personal notes and analyze their job search activity.

### Project Objectives

- Provide a centralized system for managing job applications.
- Track recruitment progress across different companies.
- Organize interview schedules and preparation notes.
- Provide meaningful insights through dashboard analytics.
- Implement secure user authentication and authorization.
- Demonstrate full-stack development using the MERN stack.
- Maintain clean, modular and maintainable code.

---

## 2. Technology Stack

**The application must strictly use the MERN stack.**

No alternative backend frameworks, databases or frontend frameworks should be introduced.

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Frontend development and build tooling |
| React Router DOM | Client-side routing |
| Axios | HTTP communication |
| CSS3 | Styling and responsive layouts |
| Recharts | Dashboard charts and visualizations |
| React Context API | Authentication and shared state |
| Lucide React | Consistent interface icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| Mongoose | MongoDB object modeling |
| bcryptjs | Password hashing |
| JSON Web Token | Authentication |
| express-validator | Request validation |
| dotenv | Environment configuration |
| cookie-parser | Authentication cookie handling |
| cors | Cross-origin configuration |
| helmet | HTTP security headers |

### Database

- MongoDB Community Server (local development).
- MongoDB Atlas may be supported through a configurable connection string.
- Mongoose for schema definitions, relationships and database operations.

### Development and Testing

- Visual Studio Code.
- Git and GitHub.
- Postman.
- MongoDB Compass.
- Node.js test runner or an appropriate testing framework.
- Supertest for backend API testing.
- React Testing Library and Vitest for frontend testing.

**Technology restrictions:**

- Do not use Python, Django, Flask, PHP, Java or other backend technologies.
- Do not use Firebase or Supabase.
- Do not use PostgreSQL, MySQL or other databases.
- Do not use Next.js or alternative frontend frameworks.
- Do not introduce unnecessary libraries or architectural complexity.
- All application logic must remain within the React, Node.js, Express and MongoDB ecosystem.

---

## 3. UI/UX Design Requirements

### Design Direction

ApplyTrack should have a professional recruitment-platform appearance inspired by modern employment portals and SaaS dashboards.

The interface should feel polished, trustworthy, minimal and business-oriented.

It must not replicate the exact design, branding or color scheme of Naukri.com or any other recruitment platform.

### Color Palette

Use an earthy green and brown color system.

| Color | Hex Code | Usage |
|---|---|---|
| Forest Green | #244B3B | Primary brand color |
| Deep Green | #19392E | Sidebar and emphasis |
| Sage Green | #47745B | Secondary actions |
| Muted Olive | #A5B99A | Highlights |
| Warm Clay | #B18A64 | Accent elements |
| Ivory | #F3F0E8 | Background |
| White | #FFFFFF | Cards and surfaces |
| Charcoal | #292D2A | Primary text |
| Muted Gray | #777D78 | Secondary text |
| Border Gray | #E4E7E2 | Borders and separators |

### Visual Guidelines

- Use a consistent typography system.
- Prefer Inter or a similar professional sans-serif font.
- Use rounded cards with subtle borders and restrained shadows.
- Maintain consistent spacing and alignment.
- Use a clean sidebar and top navigation.
- Use clear visual hierarchy for dashboard metrics.
- Use consistent status badges.
- Avoid excessive gradients, animations and decorative elements.
- Use loading skeletons and empty states.
- Provide clear success and error notifications.
- Ensure responsive layouts across desktop, tablet and mobile.

### Status Colors

| Application Status | Suggested Color |
|---|---|
| Applied | Blue |
| Assessment | Purple |
| Interview | Amber |
| Offer | Green |
| Rejected | Red |
| Withdrawn | Gray |

### Layout Structure

Authenticated pages should use a consistent application shell:

- Left sidebar containing navigation.
- Top header containing page title, notifications placeholder and profile menu.
- Main content area containing page-specific content.
- Responsive sidebar behavior on smaller screens.

### Navigation

The sidebar should contain:

1. Dashboard
2. My Applications
3. Interviews
4. Analytics
5. Settings
6. Logout

The Analytics page may share dashboard statistics where appropriate, but should provide additional insights rather than duplicate the dashboard.

---

## 4. Core Features

### 4.1 User Authentication

Implement secure registration and login.

Features:

- User registration.
- User login.
- User logout.
- Persistent authentication across page refreshes.
- Protected frontend routes.
- Protected backend endpoints.
- Authenticated user profile retrieval.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Secure authentication cookies.

Requirements:

- Email addresses must be unique.
- Passwords must be hashed before storage.
- Never return password hashes in API responses.
- Validate all authentication inputs.
- Prevent unauthorized access to user resources.
- Use HTTP-only cookies for JWT storage.
- Configure appropriate SameSite, Secure and CORS settings.

### 4.2 Application Management

Users should be able to create, view, update and delete job applications.

Each application should contain:

| Field | Type | Required |
|---|---|---|
| Company | String | Yes |
| Job Role | String | Yes |
| Description | String | No |
| Location | String | No |
| Employment Type | String | No |
| Application Source | String | No |
| Job Posting URL | String | No |
| Application Date | Date | Yes |
| Status | String | Yes |
| Notes | String | No |

Employment types:

- Full-time
- Part-time
- Internship
- Contract
- Freelance

Application sources:

- LinkedIn
- Company Website
- Referral
- Naukri
- Indeed
- College Placement
- Other

Supported operations:

- Create application.
- View all applications.
- View individual application details.
- Update application.
- Delete application.
- Search by company or job role.
- Filter by status and employment type.
- Sort by application date or company name.
- Paginate application results.

### 4.3 Application Status Tracking

Supported statuses:

- Applied
- Assessment
- Interview
- Offer
- Rejected
- Withdrawn

Users should be able to update application status at any time.

Display the current status clearly throughout the application.

### 4.4 Interview Management

Users should be able to associate multiple interviews with a single job application.

Interview fields:

| Field | Type | Required |
|---|---|---|
| Application ID | ObjectId | Yes |
| Round | String | Yes |
| Interview Type | String | Yes |
| Scheduled Date | Date | Yes |
| Meeting Link | String | No |
| Notes | String | No |

Interview types:

- Technical
- HR
- Managerial
- Behavioral
- Assessment
- Other

Features:

- Schedule an interview.
- Edit interview details.
- Delete an interview.
- View upcoming interviews.
- View past interviews.
- Access associated application details.
- Add preparation notes.
- Open meeting links.

Interview scheduling must be validated, and the application must belong to the authenticated user.

### 4.5 Dashboard

The dashboard should provide an overview of the user's job search activity.

Display the following metrics:

- Total applications.
- Applications in progress.
- Upcoming interviews.
- Offers received.
- Rejected applications.
- Assessment-stage applications.

Dashboard components:

1. Summary metric cards.
2. Application status distribution chart.
3. Application activity overview.
4. Upcoming interviews section.
5. Recently added applications.
6. Quick action to add an application.

Use Recharts for visualizations.

Dashboard statistics must be fetched from the backend rather than calculated only from frontend data.

### 4.6 Search, Filtering and Sorting

Implement:

- Search by company name.
- Search by job title.
- Filter by application status.
- Filter by employment type.
- Filter by application source.
- Sort by application date.
- Sort alphabetically by company.
- Pagination.
- Clear filters functionality.

All filtering, sorting and pagination should be supported by the backend.

### 4.7 Analytics

Provide an additional analytics page with:

- Applications by status.
- Applications over time.
- Interview-to-offer conversion.
- Employment type distribution.
- Application source distribution.
- Overall application activity.

All analytics must use actual user data.

Display meaningful empty states when insufficient data exists.

---

## 5. Database Design

Use MongoDB with three primary collections.

### 5.1 User Model

```javascript
{
  name: String,
  email: String,
  password: String,
  createdAt: Date,
  updatedAt: Date
}
```

Requirements:

- Name is required.
- Email is required and unique.
- Email should be normalized.
- Password is required and hashed.
- Timestamps enabled.

### 5.2 Application Model

```javascript
{
  userId: ObjectId,
  company: String,
  role: String,
  description: String,
  location: String,
  employmentType: String,
  source: String,
  jobUrl: String,
  applicationDate: Date,
  status: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

Requirements:

- userId references the User collection.
- Company and role are required.
- Status must use an approved enum value.
- Application date must be valid.
- Index userId for efficient user-specific queries.
- Enable timestamps.

### 5.3 Interview Model

```javascript
{
  userId: ObjectId,
  applicationId: ObjectId,
  round: String,
  interviewType: String,
  scheduledAt: Date,
  meetingLink: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

Requirements:

- userId references User.
- applicationId references Application.
- Interview must belong to the authenticated user.
- Validate scheduledAt.
- Enable timestamps.

### Database Relationship

- One user can have multiple applications.
- One application can have multiple interviews.
- Each interview belongs to one application.
- Every resource must be associated with its owner.

When an application is deleted, its associated interviews must also be deleted to prevent orphaned records.

---

## 6. Backend Architecture

Follow a modular MVC-inspired architecture.

Responsibilities:

- Models: Database schemas.
- Routes: API endpoint definitions.
- Controllers: Business logic and HTTP responses.
- Middleware: Authentication, authorization and errors.
- Validators: Request validation.
- Config: Database and application configuration.
- Utils: Reusable helper functions.

### Required REST APIs

Base URL:

```text
/api
```

### Authentication Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register user |
| POST | /auth/login | Login user |
| POST | /auth/logout | Logout user |
| GET | /auth/me | Get authenticated user |

### Application Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | /applications | Create application |
| GET | /applications | Get user applications |
| GET | /applications/:id | Get application details |
| PUT | /applications/:id | Update application |
| DELETE | /applications/:id | Delete application |

Query parameter examples:

```text
/api/applications?status=Interview

/api/applications?search=Amazon

/api/applications?employmentType=Internship

/api/applications?sortBy=applicationDate&order=desc

/api/applications?page=1&limit=10
```

Filters should be combinable.

### Interview Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | /interviews | Create interview |
| GET | /interviews | Get user interviews |
| GET | /interviews/:id | Get interview details |
| PUT | /interviews/:id | Update interview |
| DELETE | /interviews/:id | Delete interview |

Support filtering for:

- Upcoming interviews.
- Past interviews.
- Application ID.
- Date range.

### Dashboard Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | /dashboard/stats | Dashboard statistics |
| GET | /dashboard/analytics | Extended analytics |

All statistics must be scoped to the authenticated user.

---

## 7. API Response Standards

Use a consistent JSON response format.

Successful response:

```json
{
  "success": true,
  "message": "Application created successfully",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Invalid application details",
  "errors": []
}
```

Use appropriate HTTP status codes:

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Authentication required |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 500 | Internal server error |

Implement centralized error-handling middleware.

Never expose stack traces, secrets, database credentials or sensitive information in production responses.

---

## 8. Security and Validation

Security is a core requirement, not an optional enhancement.

Implement:

- Password hashing using bcryptjs.
- JWT authentication.
- HTTP-only authentication cookies.
- Protected API endpoints.
- User ownership verification.
- Input validation using express-validator.
- MongoDB ObjectId validation.
- Mongoose schema validation.
- URL validation.
- Email validation.
- Appropriate CORS configuration.
- Helmet security headers.
- Authentication rate limiting.
- Environment variable protection.

### Ownership Verification

Every application query must be restricted to the authenticated user.

For example:

```javascript
const application = await Application.findOne({
  _id: req.params.id,
  userId: req.user.id
});
```

Never retrieve a resource using only its ID and assume the requester owns it.

Apply the same ownership checks to interview operations, including verifying that the referenced application belongs to the current user.

---

## 9. Frontend Architecture

Use React functional components and hooks.

Use React Router DOM for navigation.

Use Axios for API communication.

Use React Context API for authentication state.

Organize the frontend into reusable components.

### Required Pages

#### Public Pages

1. Login
2. Registration

#### Protected Pages

1. Dashboard
2. Applications
3. Add Application
4. Edit Application
5. Application Details
6. Interviews
7. Analytics
8. Settings / Profile

### Reusable Components

- Sidebar
- Navbar
- ProtectedRoute
- ApplicationCard
- ApplicationTable
- StatusBadge
- MetricCard
- SearchBar
- FilterDropdown
- Pagination
- InterviewCard
- ApplicationForm
- InterviewForm
- ConfirmationModal
- LoadingSpinner
- EmptyState
- ErrorMessage
- ToastNotification

Avoid unnecessarily duplicating components.

### Frontend Requirements

- Responsive layouts.
- Form validation.
- Loading states.
- Error states.
- Empty states.
- Confirmation before destructive actions.
- Success notifications.
- Protected navigation.
- Proper handling of expired authentication.
- Consistent styling and reusable design tokens.

---

## 10. Proposed Folder Structure

Create the following project structure:

```text
ApplyTrack/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   ├── applications/
│   │   │   ├── interviews/
│   │   │   └── dashboard/
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Applications.jsx
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ApplicationDetails.jsx
│   │   │   ├── Interviews.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Settings.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── applicationService.js
│   │   │   ├── interviewService.js
│   │   │   └── dashboardService.js
│   │   │
│   │   ├── hooks/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── applicationController.js
│   │   ├── interviewController.js
│   │   └── dashboardController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── notFoundMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Application.js
│   │   └── Interview.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── interviewRoutes.js
│   │   └── dashboardRoutes.js
│   │
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── applicationValidator.js
│   │   └── interviewValidator.js
│   │
│   ├── utils/
│   │   └── generateToken.js
│   │
│   ├── tests/
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── screenshots/
├── .gitignore
└── README.md
```

The structure may be extended when necessary, but avoid unnecessary complexity.

---

## 11. Testing Requirements

Testing must cover backend APIs and important frontend workflows.

### Authentication Testing

- Register a new user.
- Attempt duplicate registration.
- Login with valid credentials.
- Login with incorrect credentials.
- Access protected routes without authentication.
- Logout and verify session invalidation.

### Application Testing

- Create an application.
- Retrieve all applications.
- Retrieve an individual application.
- Update application information.
- Delete an application.
- Submit invalid data.
- Verify search and filtering.
- Verify pagination.
- Verify ownership restrictions.

### Interview Testing

- Schedule an interview.
- Retrieve interview records.
- Update interview details.
- Delete an interview.
- Verify application ownership.
- Verify upcoming and past interview filtering.

### Dashboard Testing

- Verify total application count.
- Verify status-wise counts.
- Verify upcoming interview counts.
- Verify offers and rejected applications.
- Compare dashboard statistics against database records.
- Verify that one user cannot see another user's data.

### Frontend Testing

- Registration and login workflows.
- Protected route behavior.
- Application CRUD workflows.
- Search and filtering.
- Interview management.
- Loading and error states.
- Form validation.

Use Postman for manual API verification.

Do not claim tests have passed unless they have actually been executed.

---

## 12. Installation and Setup

Follow the Windows setup and run instructions above. The backend connects to MongoDB before accepting application requests.

---

## 13. Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Express server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | JWT signing secret |
| CLIENT_URL | Frontend origin |
| NODE_ENV | Development or production |

### Frontend

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

Never commit actual environment files or secrets.

Include `.env.example` files with placeholder values.

---

## 14. Development Priorities

Implement the application in the following order.

| Priority | Feature |
|---|---|
| P0 | Project initialization |
| P0 | MongoDB connection |
| P0 | Authentication |
| P0 | Application CRUD |
| P0 | Frontend authentication |
| P0 | Application frontend integration |
| P1 | Search and filtering |
| P1 | Interview management |
| P1 | Dashboard statistics |
| P1 | Analytics |
| P1 | Validation and error handling |
| P1 | Responsive UI |
| P1 | Testing |
| P1 | Documentation |

All P0 requirements must work before considering the application feature-complete.

---

## 15. Future Enhancements

Potential future features:

- Email reminders.
- Calendar integration.
- Resume management.
- CSV export.
- Application activity timeline.
- Advanced analytics.
- Job portal integrations.

These should not interfere with completing the initial version.

---

## 16. Definition of Done

The project is considered complete only when:

1. A new user can register and log in.
2. Authentication persists across refreshes.
3. Users can create, view, update and delete applications.
4. Users can search, filter and sort applications.
5. Users can schedule and manage interviews.
6. Dashboard statistics reflect actual database records.
7. Analytics use authenticated user data.
8. Users cannot access another user's resources.
9. Forms validate invalid input correctly.
10. Backend errors are handled consistently.
11. Frontend and backend communicate correctly.
12. The application works locally on Windows.
13. Important API and frontend workflows have been tested.
14. The project contains clear setup documentation.
15. The UI is responsive and visually consistent.

---

## 17. Instructions for the Development Assistant

**This section is important. The entire README is the implementation specification.**

When implementing this project, follow these instructions:

1. Read and understand the complete README before starting implementation.
2. Implement the entire project, including frontend, backend and database integration.
3. Do not stop after generating a basic UI or backend skeleton.
4. Do not replace actual functionality with static or hardcoded data.
5. Every frontend action must be connected to its corresponding backend functionality.
6. Every API must have appropriate validation and error handling.
7. Implement authentication and resource ownership correctly.
8. Maintain the specified project folder structure.
9. Use the specified earthy green and brown design system consistently.
10. Ensure all pages are functional and responsive.
11. Use environment variables for configuration.
12. Include complete package.json files and required npm scripts.
13. Include `.env.example` files.
14. Include meaningful test cases.
15. Include clear installation and execution instructions.
16. Avoid unnecessary dependencies and overengineering.
17. Do not omit features silently. Document any genuine implementation limitation.
18. Do not claim functionality or tests are complete without verification.

### Expected Deliverables

The completed implementation must contain:

- Complete React frontend.
- Complete Express backend.
- MongoDB Mongoose models.
- Functional authentication.
- Application management.
- Interview management.
- Dashboard and analytics.
- Search, filtering and sorting.
- Validation and error handling.
- Backend and frontend tests.
- Environment configuration examples.
- Complete project README.
- Git-ready `.gitignore`.

### Final Verification

Before declaring the project complete:

- Verify that all required files exist.
- Install dependencies.
- Start the MongoDB connection.
- Run the backend.
- Run the frontend.
- Execute automated tests.
- Verify the main workflows.
- Fix any discovered issues.
- Provide a summary of implemented features and remaining limitations.

The final result must be a functional, maintainable MERN application rather than a collection of disconnected code files.

---

## 18. Project Information

| Attribute | Details |
|---|---|
| Project Name | ApplyTrack |
| Category | Full-Stack Web Application |
| Frontend | React.js |
| Backend | Node.js and Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Architecture | Client-Server, MVC-inspired |
| Primary Purpose | Job Application Management |
| Development Platform | Windows 10 |
| Assessment | Frigga Cloud Labs – Software Developer Intern Technical Assessment |

**Project tagline:** Your career journey, organized.


---

</details>
