# Invitation Flow Documentation

## Overview

This flow enables an authenticated organization user with the `member:invite` permission to invite another user into the same organization.

The end-to-end journey is:

1. Owner/manager sends an invitation by email.
2. Backend generates a unique invitation token and a frontend link.
3. Frontend opens the invitation link.
4. Invited user enters their name and password on the public accept page.
5. Backend validates the token, creates the user in the database, and marks the invitation as accepted.
6. The new user can then log in normally.

---

## Status Lifecycle

Invitation status values:

- `0` → `PENDING`
- `1` → `ACCEPTED`
- `2` → `EXPIRED`
- `3` → `CANCELLED`

Business rules:

- A new invitation is created in `PENDING` state.
- If the invitee does not complete setup within 48 hours, the invitation is automatically marked `EXPIRED`.
- If the creator cancels an invitation, its status becomes `CANCELLED`.
- Once accepted, the invitation cannot be accepted again.

---

## API Endpoints

### 1) List invitations

Method: `GET`

Path: `/api/invitations`

Auth: Required (`Bearer token`)

Permission: `member:invite`

Query params:

- `page` — default `1`
- `limit` — default `10`, max `100`
- `status` — optional numeric status filter
- `search` — optional email/name search filter

Example response:

```json
{
  "data": [
    {
      "id": 1,
      "firstName": "Ali",
      "lastName": "Khan",
      "email": "ali@example.com",
      "organization": {
        "id": 1,
        "name": "Acme Org"
      },
      "role": {
        "id": 2,
        "name": "manager"
      },
      "status": 0,
      "expiresAt": "2026-08-06T12:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

### 2) Create invitation

Method: `POST`

Path: `/api/invitations`

Auth: Required

Permission: `member:invite`

Request body:

```json
{
  "firstName": "Ali",
  "lastName": "Khan",
  "email": "ali@example.com",
  "roleId": 2
}
```

Behavior:

- Validates that the inviter is authenticated.
- Checks that the email is not already used by an existing user.
- Prevents duplicate active invitations for the same organization and email.
- Generates an invitation token with a `48h` expiry.
- Returns a frontend invitation link in the response.

### 3) Cancel invitation

Method: `PATCH`

Path: `/api/invitations/:id/cancel`

Auth: Required

Permission: `member:invite`

Behavior:

- Only `PENDING` invitations may be cancelled.
- Once cancelled, the invitee cannot complete the password setup flow.

### 4) Accept invitation and set password

Method: `POST`

Path: `/api/invitations/accept`

Auth: Not required, public endpoint

Request body:

```json
{
  "token": "<invitation-token>",
  "name": "Ali Khan",
  "password": "StrongPass123"
}
```

Behavior:

- Validates the invitation token.
- Checks token expiry.
- Creates the user in the organization.
- Assigns the invited role.
- Marks invitation as `ACCEPTED`.
- Returns a fresh login token for immediate authentication.

---

## Important Implementation Notes

### Permission coverage

The `member:invite` permission is now available through the role seed configuration so owners and managers can invite members.

### Pagination

The invitation listing endpoint uses:

- `page`
- `limit`
- `Math.ceil(total / limit)` for `totalPages`

This keeps the endpoint scalable and production-friendly.

### Validation rules

- Required fields for invite creation must be provided.
- Password must be at least 8 characters long.
- Duplicate active invitations are blocked.
- A cancelled invitation cannot be reused.
- Expired invitations are normalized on listing.

---

## Recommended Frontend Flow

1. User opens the shared invitation link from the email.
2. Frontend extracts the `token` from the query string.
3. Frontend shows a set-password form.
4. Frontend calls `POST /api/invitations/accept`.
5. Backend returns the login token and created user details.
6. Frontend stores the token and redirects to the dashboard.

---

## Notes

- The email delivery here is currently a stubbed console log with the generated invitation link.
- For production, replace that stub with a real email provider such as SendGrid, Resend, or AWS SES.
