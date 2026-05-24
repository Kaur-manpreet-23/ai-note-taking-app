# AI Note Taking App

A secure note-sharing application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **Prisma ORM**, and **PostgreSQL**.

The application allows users to:

- Create and manage personal notes
- Generate secure share links
- Share notes publicly or with password protection
- Create one-time or time-based share links
- Revoke links anytime
- Track note views securely
- Prevent concurrent access for one-time links

---

# Tech Stack Used

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Icons | Lucide React |
| Backend | Next.js Server Actions |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT + HTTP-only cookies |
| Password Hashing | bcryptjs |
| Token Generation | Node.js crypto |

---

# Project Structure

```txt
my-project/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│   ├── app/
│   │   ├── login/
│   │   ├── register/
│   │   ├── dashboard/
│   │   ├── account/
│   │   ├── notes/
│   │   │   ├── new/
│   │   │   └── [id]/
│   │   └── share/
│   │       └── [token]/
│   │
│   ├── components/
│   │   └── ui/
│   │
│   ├── generated/
│   │   └── prisma/
│   │
│   └── lib/
│       ├── auth.ts
│       └── prisma.ts
│
├── .env
├── prisma.config.ts
├── package.json
└── README.md
```

---

# Setup Instructions

## 1. Clone the repository

```bash
git clone <repo-url>
cd ai-note-taking-app
```

---

## 2. Install dependencies

```bash
npm install
```

---

## 3. Setup environment variables

Create `.env`

```env
DATABASE_URL="your_postgres_connection_string"
SESSION_SECRET="your_secret_key"
```

Generate session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 4. Run database migrations

```bash
npx prisma migrate dev --name init
```

---

## 5. Generate Prisma client

```bash
npx prisma generate
```

---

## 6. Start development server

```bash
npm run dev
```

Application runs at:

```txt
http://localhost:3000
```

---

# Database Schema

## User

Stores user account information.

| Field | Type |
|---|---|
| id | Int |
| email | String |
| passwordHash | String |
| createdAt | DateTime |

---

## Note

Stores user-created notes.

| Field | Type |
|---|---|
| id | Int |
| title | String |
| content | String |
| createdBy | Int |
| createdAt | DateTime |
| updatedAt | DateTime |

---

## ShareLink

Stores generated share links and access configuration.

| Field | Type |
|---|---|
| id | Int |
| noteId | Int |
| token | String |
| shareType | Enum |
| accessType | Enum |
| accessKeyHash | String? |
| expiresAt | DateTime? |
| revoked | Boolean |
| usedAt | DateTime? |
| viewCount | Int |
| createdAt | DateTime |
| updatedAt | DateTime |

---

# Share Link Flow

## Owner Flow

```txt
Dashboard
    ↓
Create Note
    ↓
Save Note
    ↓
Open Existing Note
    ↓
Generate Share Link
```

---

## Viewer Flow

```txt
Open Share URL
    ↓
Validate Link
    ↓
Check Expiry / Revocation
    ↓
Check Access Type
    ↓
(Optional) Enter Password
    ↓
Open Note
```

---

# Password / Key Generation Logic

## Share Token

Generated using Node.js crypto:

```ts
randomBytes(16).toString("hex")
```

Example:

```txt
4f7d2a9b8c6e5f1a
```

---

## Access Key

Generated using:

```ts
randomBytes(6).toString("hex").toUpperCase()
```

Example:

```txt
00F31CA0C925
```

---

## Password Storage

Passwords are never stored directly.

They are hashed using:

```txt
bcryptjs
```

before storing in the database.

---

# Expiry Logic

Two share modes are supported:

## 1. One-Time Access

- Link can only be opened once
- First successful access marks:

```txt
usedAt = current timestamp
```

- Any future access is denied

---

## 2. Time-Based Access

- Owner selects expiry date & time
- Link becomes invalid after expiration

Validation:

```ts
expiresAt <= currentTime
```

---

# Invalidate / Revoke Logic

Owners can revoke links manually.

When revoked:

```txt
revoked = true
```

All future access attempts fail immediately.

---

# View Count Logic

Each successful note open increments:

```txt
viewCount += 1
```

Displayed on:
- Dashboard
- Note page

Only successful authorized opens are counted.

---

# Race Condition Handling

One-time links require atomic access protection.

## Problem

```txt
Two users open same one-time link simultaneously
```

## Solution

Atomic database update:

```ts
updateMany({
  where: {
    id: shareLinkId,
    usedAt: null,
  },
  data: {
    usedAt: now,
  },
})
```

## Result

- First request succeeds
- Second request fails automatically

This prevents concurrent access to one-time links.

---

# Authentication Flow

Authentication uses:

```txt
JWT + HTTP-only cookies
```

## Flow

```txt
Login/Register
    ↓
JWT generated
    ↓
Stored in secure cookie
    ↓
Validated on protected routes
```

---

# Security Features

- Password hashing using bcrypt
- HTTP-only session cookies
- Protected routes
- Share link revocation
- Expiry validation
- One-time access enforcement
- Atomic race-condition handling

---

# Future Improvements

- Rich text editor
- Autosave drafts
- Real-time collaboration
- Note folders/tags
- Multi-device session management
- Analytics dashboard
- Email-based sharing
- Rate limiting
- Audit logs