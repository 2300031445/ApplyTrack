# ApplyTrack — Development Instructions

## 1. Project authority

Read the entire README.md before implementing anything.

README.md is the authoritative functional and technical specification. This AGENTS.md supplements it with the approved UI design, implementation decisions and verification requirements.

Project: ApplyTrack — Job Application Management System.

Tagline: Your career journey, organized.

Assessment: Frigga Cloud Labs — Software Developer Intern Technical Assessment.

Build the complete functional application, not a prototype.

## 2. Mandatory technology stack

Frontend:
- React.js with Vite
- React Router DOM
- Axios
- Plain CSS3
- React Context API
- Recharts
- Lucide React

Backend:
- Node.js
- Express.js
- Mongoose
- bcryptjs
- JSON Web Token
- express-validator
- dotenv
- cookie-parser
- cors
- helmet
- Authentication rate limiting

Database:
- MongoDB Community Server
- Configurable MongoDB Atlas support through MONGO_URI

Testing:
- Supertest
- Node.js test runner or suitable JavaScript testing framework
- Vitest
- React Testing Library

Do not introduce TypeScript, Next.js, Tailwind CSS, Firebase, Supabase, SQL databases, Python or alternative application frameworks.

Keep dependencies minimal.

## 3. Approved UI direction

Minimal Corporate with Earthy Green and Brown accents.

The application must resemble a polished professional recruitment management platform.

Prioritize functionality, information hierarchy, consistency, accessibility and readability.

Use predominantly white content surfaces, a warm ivory workspace and a deep forest green sidebar.

Do not use excessive decoration, glassmorphism, gradients, oversized cards or unnecessary animations.

Do not copy existing recruitment platform branding.

## 4. Design tokens

Define reusable CSS custom properties.

```css
:root {
  --color-primary: #244B3B;
  --color-primary-dark: #19392E;
  --color-secondary: #47745B;
  --color-olive: #A5B99A;
  --color-accent: #B18A64;
  --color-background: #F3F0E8;
  --color-surface: #FFFFFF;
  --color-text: #292D2A;
  --color-text-muted: #777D78;
  --color-border: #E4E7E2;

  --font-family: "Inter", Arial, sans-serif;
  --font-size-body: 14px;
  --font-size-heading: 26px;

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;

  --sidebar-width: 232px;
  --header-height: 64px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;

  --shadow-card: 0 1px 3px rgba(25, 57, 46, 0.05);
}
```

Use Inter typography with appropriate fallback fonts.

Use accessible contrast for all text and controls. Darken muted text where necessary for accessibility.

Primary buttons: forest green with white text.

Secondary buttons: white or transparent with subtle borders.

Destructive actions: muted red with clear confirmation.

Inputs: 40–44px minimum height, visible labels, consistent borders and accessible focus states.

Use Lucide React icons consistently.

## 5. Status badge colors

| Status | Background | Text |
|---|---|---|
| Applied | #EAF0F8 | #345D91 |
| Assessment | #F0EAF7 | #75529C |
| Interview | #FAF0DF | #95651C |
| Offer | #E7F1E9 | #326644 |
| Rejected | #F9E8E6 | #A44740 |
| Withdrawn | #EDF0ED | #606760 |

Always display the status label. Never communicate status through color alone.

## 6. Application shell

Create a reusable authenticated layout.

Sidebar:
- 232px desktop width
- Deep green background
- Briefcase icon and ApplyTrack wordmark
- Dashboard
- My Applications
- Interviews
- Analytics
- Settings
- Logout anchored near the bottom
- Subtle lighter green active navigation background

Header:
- 64px height
- White background
- Page title
- Notifications placeholder
- Profile avatar using user initials
- Profile menu

Main workspace:
- Ivory background
- Consistent page padding
- White cards with subtle borders
- Restrained shadows
- Responsive content layout

No decorative motivational sidebar panels.

## 7. Page specifications

### Login and Registration

Use a split-screen desktop layout.

Left panel:
- Deep green background
- ApplyTrack wordmark
- Project tagline
- Short product description
- Small warm clay accent

Right panel:
- White background
- Accessible form
- Clear validation messages
- Password visibility toggle
- Link between login and registration

Registration includes name, email, password and password confirmation.

Do not add nonfunctional social login or password recovery links.

### Dashboard

Display:
- Total applications
- Applications in progress
- Upcoming interviews
- Offers received
- Rejected applications
- Assessment-stage applications

Use a compact metric grid.

Use Recharts for:
- Application status donut chart
- Monthly application activity bar chart

Include:
- Recent applications table
- Upcoming interviews
- Add Application primary action

Use actual backend statistics. Never hardcode dashboard values.

### My Applications

Use a compact table on desktop and readable application cards on mobile.

Include:
- Search by company or role
- Status filter
- Employment type filter
- Source filter
- Sorting
- Clear filters
- Pagination
- Add Application button

Table columns:
- Company and role
- Employment type
- Application source
- Application date
- Status
- Actions

Actions:
- View
- Edit
- Delete with confirmation

All filtering, sorting and pagination must be implemented on the backend.

### Add and Edit Application

Use one reusable form.

Group fields into:
- Job information
- Application information
- Job description
- Personal notes

Include every application field and enum defined in README.md.

Use two columns where appropriate on desktop and one column on mobile.

Show inline validation, submission loading state, cancel and save actions.

### Application Details

Display:
- Company and role
- Current status
- Application metadata
- Job posting URL
- Job description
- Personal notes
- Associated interviews

Provide edit, delete, status update and interview scheduling actions.

### Interviews

Provide Upcoming and Past tabs.

Display interview company, role, round, interview type, date, time, meeting link and preparation notes.

Support scheduling, editing and deletion.

Validate application ownership.

Display dates and times in the user's local timezone.

### Analytics

Provide:
- Applications by status
- Applications over time
- Employment type distribution
- Application source distribution
- Interview-to-offer conversion
- Overall activity

Use actual authenticated user data.

Document the exact conversion formula and denominator.

Do not present an estimated conversion metric as historical fact. If the available schema cannot support the intended metric, make a minimal documented schema extension or display a meaningful unavailable state.

### Settings / Profile

Display authenticated user information.

Do not create editable settings controls unless their corresponding backend functionality is implemented.

The README only mandates authenticated profile retrieval, so a functional read-only profile is acceptable for the initial version.

## 8. Responsive behavior

Desktop: 1200px and above.
- Full sidebar
- Multi-column metric grid
- Application table
- Side-by-side charts

Tablet: 768px–1199px.
- Collapsible navigation
- Reduced grid columns
- Responsive charts

Mobile: below 768px.
- Navigation drawer
- Single-column forms
- Application cards
- Stacked content
- Accessible touch targets

Prevent page-level horizontal overflow.

## 9. Backend implementation

Follow the MVC-inspired folder structure in README.md.

Implement all specified models, controllers, routes, validators, middleware and configuration.

Every protected database operation must be scoped to the authenticated user.

Implement:
- Secure registration and login
- Persistent cookie authentication
- Logout
- Authenticated profile retrieval
- Application CRUD
- Search, filtering, sorting and pagination
- Interview CRUD
- Upcoming and past interview filtering
- Dashboard statistics
- Extended analytics
- Cascade deletion of associated interviews
- Centralized error handling

Use consistent API response formats and HTTP status codes.

## 10. Security

Implement all README security requirements.

Additionally:
- Validate allowed request fields rather than blindly spreading request bodies into database updates.
- Restrict accepted sorting fields and query parameters.
- Escape user-supplied regular expression search input.
- Enforce reasonable pagination limits.
- Validate HTTP and HTTPS URLs.
- Configure cookie and CORS settings appropriately.
- Protect cookie-authenticated state-changing requests against CSRF.
- Prevent password hashes from appearing in API responses.
- Do not log secrets or authentication tokens.
- Document session expiration and logout behavior.
- Ensure logout behavior satisfies the README's session invalidation requirement.

Never commit real secrets.

## 11. Data and UI states

Production pages must not depend on mock data.

A newly registered account should have zero applications and meaningful empty states.

Implement:
- Loading skeletons or loading indicators
- Empty states
- Inline form validation
- Error messages
- Success and error notifications
- Confirmation dialogs
- Expired authentication handling

Disable duplicate submissions while requests are pending.

Ensure keyboard navigation and visible focus states.

## 12. Implementation sequence

1. Inspect the repository and README.
2. Initialize the client and server.
3. Configure environment variables and MongoDB.
4. Implement database models.
5. Implement authentication and authorization.
6. Implement application management APIs.
7. Implement interview management APIs.
8. Implement dashboard and analytics APIs.
9. Establish the frontend design system and application shell.
10. Implement authentication pages.
11. Implement all protected pages.
12. Connect every required frontend workflow to the backend.
13. Implement responsive layouts and accessibility.
14. Add automated tests.
15. Install dependencies and execute verification.
16. Fix discovered defects.
17. Complete documentation.

Do not stop after generating a plan or skeleton.

## 13. Testing and verification

Cover every testing category specified in README.md.

Include meaningful tests for:
- Registration and duplicate emails
- Valid and invalid login
- Protected endpoints
- Logout and session behavior
- Application CRUD
- Search, filtering and pagination
- Invalid request handling
- Cross-user ownership restrictions
- Interview CRUD
- Interview filtering
- Cascade deletion
- Dashboard statistics
- Analytics
- Frontend authentication
- Form validation
- Application workflows
- Interview workflows
- Loading and error states

Use an isolated test database. Never run destructive tests against a user's existing database.

Execute dependency installation, frontend production build and automated tests.

Start the backend and frontend where the environment permits.

Verify main workflows against MongoDB.

Do not claim successful execution if the environment prevents verification.

## 14. Documentation and deliverables

Deliver:
- Complete client directory
- Complete server directory
- Required package.json files
- Dependency lockfiles
- Client and server .env.example files
- Git-ready .gitignore
- Automated tests
- API documentation
- Windows installation instructions
- Screenshots directory
- Implementation summary

Preserve the original README requirements. Extend documentation without silently removing requirements.

Document any assumptions, schema extensions, unresolved limitations or deviations.

## 15. Definition of Done

The project is complete only when all README requirements are satisfied and the frontend, backend and MongoDB integration work together.

No disconnected UI controls.
No fake statistics.
No placeholder implementations for required features.
No silently omitted requirements.
No fabricated test results.

At completion, report:
- Implemented features
- Project structure
- Setup instructions
- Commands executed
- Tests passed and failed
- Security decisions
- Remaining limitations
- Any requirements that could not be verified