# ApplyTrack API

The local API base URL is `http://localhost:5000/api`. Requests and responses use JSON. Successful responses contain `success: true`, `message`, and `data`. Errors contain `success: false`, `message`, and an `errors` array with optional field-level entries of the form `{ field, message }`.

| Status | Meaning |
|---|---|
| 200 | Request succeeded |
| 201 | Resource created |
| 400 | Invalid field, query, ID, date, or JSON |
| 401 | Invalid credentials, missing session, expired session, or revoked session |
| 403 | Request origin or mutation header failed CSRF verification |
| 404 | Resource is missing or outside the signed-in user's account |
| 409 | Email already registered |
| 413 | Request exceeded the JSON body limit |
| 429 | Too many registration or login attempts from the same IP |
| 500 | Unexpected server error |

## Authentication

| Method and path | Request |
|---|---|
| POST /auth/register | `name`, `email`, `password`, optional `passwordConfirmation` which must match when supplied |
| POST /auth/login | `email`, `password` |
| POST /auth/logout | Requires an active session |
| GET /auth/me | Returns `id`, `name`, `email`, and `createdAt` |

Registration and login set the session cookie. Send cookies with subsequent requests, and send `X-ApplyTrack-Request: 1` on every POST, PUT, PATCH, or DELETE. Browsers must also use the configured `CLIENT_URL` origin. The session expires seven days after issuance. Logging out revokes the current session in MongoDB and clears its cookie.

## Applications

| Method and path | Operation |
|---|---|
| GET /applications | List with backend search, filtering, sorting, and pagination |
| POST /applications | Create an application |
| GET /applications/:id | Read an application |
| PUT /applications/:id | Update application details |
| PATCH /applications/:id/status | Update status using `{ "status": "Interview" }` |
| DELETE /applications/:id | Delete an application and its interviews |

An application body requires `company`, `role`, `applicationDate` in `YYYY-MM-DD` format, and `status`. Optional fields are `description`, `location`, `employmentType`, `source`, `jobUrl`, and `notes`. On update, omitted optional fields retain their current values. Send an empty string to clear an optional input.

Status supports Applied, Assessment, Interview, Offer, Rejected, and Withdrawn. Employment type supports Full-time, Part-time, Internship, Contract, and Freelance. Source supports LinkedIn, Company Website, Referral, Naukri, Indeed, College Placement, and Other. URLs must use HTTP or HTTPS.

The list accepts `search`, `status`, `employmentType`, `source`, `sortBy` (`applicationDate` or `company`), `order` (`asc` or `desc`), `page`, and `limit`. Defaults are newest application date first, page 1, and 10 per page. Maximum page size is 100. The result contains `items`, `page`, `limit`, `total`, and `totalPages`.

## Interviews

| Method and path | Operation |
|---|---|
| GET /interviews | List with optional `when`, `applicationId`, `from`, and `to` |
| POST /interviews | Schedule an interview for an owned application |
| GET /interviews/:id | Read an interview and its application's identifying details |
| PUT /interviews/:id | Update interview details |
| PATCH /interviews/:id/complete | Record completion of an interview after its scheduled time |
| DELETE /interviews/:id | Delete an interview |

An interview body requires `applicationId`, `round`, `interviewType`, and `scheduledAt`. Optional fields are `meetingLink` and `notes`. Interview types are Technical, HR, Managerial, Behavioral, Assessment, and Other. `scheduledAt`, `from`, and `to` accept ISO 8601 timestamps with timezone offsets. Range bounds are inclusive. For `when`, use `upcoming` for future scheduled interviews and `past` for elapsed or completed interviews. Read endpoints include application company and role under `applicationId`.

Interviews stay associated with the original application. Completion is repeatable and preserves the original completion timestamp. Completed interviews keep their scheduled time, while the round, interview type, link, and notes remain editable.

## Dashboard and analytics

| Method and path | Operation |
|---|---|
| GET /dashboard/stats | Six metrics, status counts, six months of activity, recent applications, and upcoming interviews |
| GET /dashboard/analytics | Status, employment and source distributions, historical month totals, overall activity, and recorded conversion |

The dashboard counts Applied, Assessment, and Interview as in progress. Offers use current Offer status. Monthly totals are grouped by the stored calendar application date. Analytics returns `conversion.numerator`, `conversion.denominator`, and a `conversion.percentage` from 0 to 100, or `null` when the denominator is zero.

## Postman walkthrough

Import [ApplyTrack.postman_collection.json](ApplyTrack.postman_collection.json) and run it against a local or test instance. The collection creates a unique disposable account and deletes the sample application and interview.

1. Use `http://localhost:5000/api` for all requests. Enable the cookie jar and add `X-ApplyTrack-Request: 1` to writes. Use `Content-Type: application/json` for writes with a body.
2. Register a disposable account with a unique email. Check that `GET /auth/me` returns the profile and use the same host throughout.
3. Create an application using `{"company":"Example Studio","role":"Developer Intern","applicationDate":"2026-12-01","status":"Applied"}`. Copy its `data._id`. Query `/applications?search=studio&status=Applied&page=1&limit=10`.
4. Schedule an interview with that ID. For the conversion workflow, use a timestamp in the past, then call its completion route before updating the application status to Offer. Check both dashboard endpoints.
5. Delete the application and verify the interview's detail endpoint returns 404. Log out and verify `GET /auth/me` returns 401.
