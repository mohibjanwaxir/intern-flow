
# API reference

All protected routes require `Authorization: Bearer <JWT>`.

## Authentication
- `POST /api/auth/login` `{ "email": "...", "password": "..." }`
- `GET /api/auth/me`

## Admin: interns
- `GET /api/users?search=...`
- `POST /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

## Tasks
- `GET /api/tasks` (admin: all; intern: own)
- `POST /api/tasks` (admin)
- `PUT /api/tasks/:id` (admin)
- `DELETE /api/tasks/:id` (admin)
- `GET /api/tasks/progress` (current user)
- `GET /api/tasks/progress/:userId` (admin)

## Submissions
- `GET /api/submissions`
- `POST /api/submissions` multipart fields: `taskId`, `message`, optional `file`
- `PATCH /api/submissions/:id/review` (admin) `{ "status": "approved|revision|rejected", "feedback": "..." }`

## Dashboard
- `GET /api/dashboard/admin` (admin)
- `GET /api/dashboard/intern`

## Notifications
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
