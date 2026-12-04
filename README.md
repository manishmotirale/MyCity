<div align="center">

<img src="./mycity_assets/mycity-hero.svg" alt="MyCity — Report. Engage. Improve. Animated civic-tech banner" width="100%"/>

<br/>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.3-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 16"/>
  <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19"/>
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Prisma-5.22-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma"/>
  <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/NextAuth.js-v4-7C3AED?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="NextAuth.js"/>
  <img src="https://img.shields.io/badge/Leaflet-OpenStreetMap-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet"/>
  <img src="https://img.shields.io/badge/Cloudinary-Signed_Uploads-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white" alt="Cloudinary"/>
  <img src="https://img.shields.io/badge/Gemini_2.5_Flash-AI_Vision-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini Vision"/>
</p>

<p>
  <strong>A full-stack, gamified civic issue tracking platform connecting citizens, municipal authorities, and city administrators — from street photo to photo-verified repair.</strong>
</p>

<p>
  <a href="#-overview--vision">Overview</a> •
  <a href="#-transparent-issue-lifecycle">Lifecycle</a> •
  <a href="#-complete-feature-guide">Features</a> •
  <a href="#-gamification-civic-coins-reputation--medals">Rewards</a> •
  <a href="#-system-architecture--tech-stack">Architecture</a> •
  <a href="#-database-schema--data-models">Database</a> •
  <a href="#-routes-server-actions--api-reference">API Reference</a> •
  <a href="#-getting-started">Getting Started</a>
</p>

</div>

---

## 📑 Table of Contents

1. [Overview & Vision](#-overview--vision)
2. [Transparent Issue Lifecycle](#-transparent-issue-lifecycle)
3. [Complete Feature Guide](#-complete-feature-guide)
   - [Public Landing Page](#1-public-landing-page-)
   - [Civic Social Feed & Interactive City Map](#2-civic-social-feed--interactive-city-map--and-viewmap)
   - [Photo-First 3-Step Report Wizard & AI Vision Assistant](#3-photo-first-3-step-report-wizard--ai-vision-assistant-report)
   - [Issue Detail, Lightbox & Proof Verification](#4-issue-detail-lightbox--proof-verification-issueid)
   - [Personal Civic Dashboard](#5-personal-civic-dashboard-dashboard)
   - [Profile & Civic Coin Wallet](#6-profile--civic-coin-wallet-profile)
   - [Public City Leaderboard](#7-public-city-leaderboard-leaderboard)
   - [Municipal Authority Queue](#8-municipal-authority-queue-authority)
   - [City Admin Panel & Role Management](#9-city-admin-panel--role-management-admin)
4. [12 Supported Civic Categories](#%EF%B8%8F-12-supported-civic-categories)
5. [Gamification: Civic Coins, Reputation & Medals](#-gamification-civic-coins-reputation--medals)
6. [System Architecture & Tech Stack](#-system-architecture--tech-stack)
7. [Database Schema & Data Models](#%EF%B8%8F-database-schema--data-models)
8. [Routes, Server Actions & API Reference](#-routes-server-actions--api-reference)
9. [Project Directory Structure](#-project-directory-structure)
10. [Design System, Theming & Motion](#-design-system-theming--motion)
11. [Security, Validation & Resilience](#-security-validation--resilience)
12. [Getting Started (Local Setup)](#-getting-started)
13. [Production Deployment Checklist](#-production-deployment-checklist)
14. [Roadmap & Contributing](#-roadmap--contributing)

---

## 🌆 Overview & Vision

> **MyCity turns everyday street problems into visible, photo-verified civic progress.**

Traditional civic complaint portals operate like a black box: a citizen submits a form, receives a ticket number, and never sees whether the issue was verified, assigned, or actually repaired.

**MyCity** replaces that silence with an accountable, community-prioritized workflow built for three distinct roles:

- **👤 Citizens** document real street issues with a photo, let **AI Vision** draft the report, drop an exact **OpenStreetMap** pin, rally neighbours to upvote priority problems, track every stage live like a parcel, and earn **Civic Coins** + animated hexagonal **Achievement Medals**.
- **🏛️ Authorities** work from a clean, pre-prioritized queue containing only issues that crossed the **5-vote community validation threshold**, update work status live, and close tickets only by uploading a **mandatory proof-of-resolution photograph**.
- **🛡️ City Admins** monitor live fix rates, average time-to-fix, status & category breakdowns, and promote or demote user roles directly from the admin panel.

---

## 🔄 Transparent Issue Lifecycle

<div align="center">
  <img src="./mycity_assets/issue-lifecycle.svg" alt="Animated 4-stage transparent issue lifecycle: Pending, Validated, In Progress, Resolved" width="100%"/>
</div>

<br/>

Every issue moves through a strictly enforced 4-stage state machine backed by atomic Prisma `WHERE` guards so stages cannot be skipped or replayed:

| Stage | Prisma `IssueStatus` | How It Enters This Stage | Accountability & Side Effects |
|:---|:---|:---|:---|
| **01** | `PENDING` | Citizen completes the 3-step `/report` wizard (`createIssue` Server Action). | Published immediately to the live feed & map; author earns **+10 Civic Coins** and unlocks **First Responder** on their first report. |
| **02** | `VALIDATED` | Reaches **`UPVOTE_THRESHOLD` (5)** unique neighbour votes via `POST /api/issues/[id]/upvote`. | Self-voting is blocked (`403`); unique `(issueId, userId)` DB constraint prevents duplicate votes (`409`). Automatically surfaces in `/authority`. |
| **03** | `IN_PROGRESS` | `AUTHORITY` or `ADMIN` clicks **Start Resolution** (`PATCH /api/issues/[id]/resolve` with `action: "start"`). | Enforced with `where: { id, status: 'VALIDATED' }` so only validated reports can start; citizens see live progress update. |
| **04** | `RESOLVED` | `AUTHORITY` or `ADMIN` uploads a repair photo and clicks **Confirm Resolution** (`action: "resolve"`). | Enforced with `where: { id, status: 'IN_PROGRESS' }` + mandatory trusted Cloudinary `proofPhotoUrl`. Reporter receives **+50 Civic Coins** and **Impact Hero** badge. |

---

## ⚡ Complete Feature Guide

### 1. Public Landing Page (`/`)
Signed-out visitors see a dedicated product introduction (`components/home/LandingHero.tsx`) with zero leakage of private citizen reports:
- Hero section with live animated workflow preview card and live platform counters (`Issues tracked`, `Verified fixes`, `Community members`, and dynamic `Fix rate`).
- **How It Works** 4-step breakdown (`#how-it-works`), **Role Ecosystem** showcase (`#features`), **12 Civic Categories** showcase, and **Gamification Rewards** preview (`#rewards`) rendering the live animated hexagonal SVG medals.
- Graceful **Database Unreachable** banner if PostgreSQL/Neon is temporarily unavailable.

### 2. Civic Social Feed & Interactive City Map (`/` and `/?view=map`)
Once signed in, `/` becomes a modern **2-column Civic Social Stream**:
- **Quick Report Composer (`FeedComposer.tsx`)** — one-click prompt to open `/report` plus horizontal quick-category shortcuts (`Pothole`, `Garbage`, `Water leak`, `Streetlight`, `Blocked drain`) that pre-select the category via `?category=`.
- **Compact Toolbar & Category Rail (`FeedFilters.tsx`, `FeedSearch.tsx`)**:
  - Live search across `title`, `description`, and `address` (case-insensitive Prisma `OR` query) with URL-synced state and one-click Reset.
  - Toggle seamlessly between **Feed** stream and **Interactive Map (`/?view=map`)**.
  - Sort by **Newest** or **Most voted**, filter by `IssueStatus`, and filter along a horizontally scrollable 12-category pill rail displaying live issue counts.
- **Rich Feed Cards (`FeedPostCard.tsx`)** — split layout (details left, 4:3 photo right), inline optimistic `UpvoteButton`, native Web Share API / clipboard fallback `FeedShareButton`, direct OpenStreetMap pin link, pending 5-vote escalation progress bar, and verified-proof indicator on resolved reports.
- **Interactive City Map (`IssueMapView.tsx`, `IssueMapCanvas.tsx`)** — client-only dynamic Leaflet + OpenStreetMap canvas with status-colored circle markers (`Pending` slate, `Validated` amber, `In Progress` sky, `Resolved` emerald), auto-fitting bounds, and rich click popups linking straight to `/issue/[id]`.
- **Sticky Role-Aware Sidebar (`FeedSidebar.tsx`)**:
  - **Personal Role Pulse** — tailored metrics per role (Citizens: *Filed / Coins / Badges*; Authorities: *Waiting / Active / Closed*; Admins: *Users / Staff / Fix %*) + quick actions.
  - **City Pulse** — city-wide resolution rate bar + live breakdown across Total, Pending, In Progress, and Resolved.
  - **Needs Neighbourhood Votes** — top 3 pending reports closest to the 5-vote escalation threshold.
  - **Top Contributors** — top 3 coin earners with link to the full `/leaderboard`.

### 3. Photo-First 3-Step Report Wizard & AI Vision Assistant (`/report`)
Designed photo-first so AI Vision can inspect the uploaded image and draft the entire report in one click (`components/ReportForm/`):
- **Step 1 — Photo & AI (`Step3Photo.tsx`)**:
  - Drag-and-drop or file picker (`JPG`, `PNG`, `WEBP`, max `10 MB`) uploading **directly from browser → Cloudinary** using a short-lived server signature from `GET /api/upload?kind=issue`.
  - **AI Photo-to-Description Assistant (`POST /api/ai/analyze-issue`)**:
    1. **Gemini 2.5 Flash** (primary when `GEMINI_API_KEY` is configured) — fetches the uploaded photo, sends inline base64 data with strict JSON response schema, and returns `category`, `title`, `description`, and `severity` (`low` / `medium` / `high`).
    2. **OpenAI `gpt-4o-mini`** (secondary when `OPENAI_API_KEY` is set) — Vision fallback with JSON mode.
    3. **Smart Draft Fallback** — when neither API key is set, generates category-aware editable municipal templates with a helpful note, ensuring zero downtime.
  - One-click **Use AI draft & continue** (fills category + title + description and advances to Step 2) or **Use description only**.
- **Step 2 — Details (`Step1Details.tsx`)**:
  - Visual 12-tile category selector with contextual hints, title (`5–100` chars) and description (`20–1000` chars) live counters, plus an inline **"AI write from photo"** helper button.
- **Step 3 — Location (`Step2Location.tsx`, `MapPicker.tsx`, `MapCanvas.tsx`)**:
  - Interactive Leaflet + OpenStreetMap picker with **Use My Location** GPS button, automatic **Nominatim** reverse geocoding (with stale-request race guard via `useRef`), editable street address input, and live coordinate pill.

### 4. Issue Detail, Lightbox & Proof Verification (`/issue/[id]`)
Two-column report dossier (`app/(main)/issue/[id]/page.tsx`):
- **Left Column**: category & status badges, full description, 5-vote community escalation meter (when `PENDING`), `UpvoteButton` + `ShareIssueButton`, parcel-style 4-step `StatusTracker`, **Verified Proof of Resolution** photo viewer (when `RESOLVED`), and reporter profile card with earned medals.
- **Right Sticky Column**: clickable evidence photo with full-screen zoom modal (`IssuePhotoViewer.tsx` built on accessible Radix `Dialog`), embedded interactive `IssueLocationMap`, formatted street address, DMS coordinates, and OpenStreetMap deep link.
- **Staff Shortcut**: `AUTHORITY` and `ADMIN` users viewing a `VALIDATED` or `IN_PROGRESS` issue see a **Manage in Queue** shortcut in the top header.

### 5. Personal Civic Dashboard (`/dashboard`)
Command center for signed-in users (`app/(main)/dashboard/page.tsx`, `components/dashboard/DashboardTabs.tsx`):
- **Command Header** with avatar, `@username`, area, join date, and quick actions (*Report with AI*, *City Map*, *Edit Profile*, plus role-gated *Queue* / *Admin* buttons).
- **5 KPI Cards** (*Reports filed*, *Resolved & fix rate*, *Civic Coins*, *Votes received / cast*, *Reputation & badges*).
- **Report Status Pipeline** stacked proportional bar across `Pending`, `Validated`, `In Progress`, and `Resolved`.
- **Civic Impact Checklist** — 4 actionable milestones (*Complete profile*, *File first report*, *Back 10 neighbours*, *Explore City Map*) with live completion count.
- **Civic Coins & Recent Ledger** card showing progress toward the `500`-coin milestone.
- **Achievements & Badges** grid + searchable, status-filterable **My Reports** (each with an inline 4-step `StatusTracker`) and **Reports I Backed** tabs.

### 6. Profile & Civic Coin Wallet (`/profile`)
- Identity overview, 4 impact counters (*Reports filed*, *Fixed*, *Votes cast*, *Votes received*), full **CoinWallet** ledger (latest 8 transactions + 500-coin milestone progress), and earned/locked badge showcase.
- **Editable Profile (`ProfileForm.tsx`, `lib/profile-actions.ts`)**:
  - Upload or remove Cloudinary avatar (`kind=avatar`).
  - Edit display name (`2–60` chars), unique `@username` (`3–20` chars, lowercase alphanumeric + underscores, protected against 12 reserved route names like `admin`, `api`, `mycity`), area (`max 80`), and bio (`max 280`).
  - Changes reflect immediately in the navbar via live JWT database refresh in `lib/auth.ts`.

### 7. Public City Leaderboard (`/leaderboard`)
- Deliberately public (`proxy.ts` allows anonymous access) so anyone can inspect civic impact rankings.
- Displays the **How to earn coins** payout grid, top 25 coin-earning citizens with gold/silver/bronze podium ranks, report & badge counts, and a dedicated **Your standing** card when a signed-in user ranks outside the top 25 (calculated via exact tiebreak count in SQL without loading the full table).

### 8. Municipal Authority Queue (`/authority`)
- Role-gated to `AUTHORITY` and `ADMIN` in `proxy.ts`, `app/(authority)/layout.tsx`, and `PATCH /api/issues/[id]/resolve`.
- Three workflow tabs: **Awaiting Action** (`VALIDATED`), **In Progress** (`IN_PROGRESS`), and **Resolved** (`RESOLVED`), with manual refresh and stale-fetch cancellation guards.
- Each `AuthorityCard` provides one-click **Start Resolution** and a **Mark Resolved** modal requiring a direct Cloudinary `proof` photo upload before closing the report.

### 9. City Admin Panel & Role Management (`/admin`)
- Role-gated to `ADMIN` across `proxy.ts`, `app/(admin)/layout.tsx`, and `PATCH /api/admin/users/[id]/role`.
- **User Role Counters** (*Total Users*, *Citizens*, *Authorities*, *Admins*).
- **Platform Analytics (`PlatformStats.tsx`)** — horizontal bar charts for issue status distribution, fix rate percentage, average resolution time in days, and all 12 categories sorted by report volume.
- **Inline Role Management (`UserRow.tsx`)** — promote or demote any other user between `CITIZEN`, `AUTHORITY`, and `ADMIN` directly from the UI (with self-demotion protection so an active admin cannot lock themselves out). Role changes take effect on the user's next request without requiring re-login.

---

## 🗂️ 12 Supported Civic Categories

| Icon | Prisma Enum (`IssueCategory`) | Display Label | Scope / Hint |
|:---:|:---|:---|:---|
| 🕳️ | `POTHOLE` | Pothole | Holes and sunken patches in the road surface |
| 🗑️ | `GARBAGE` | Garbage | Uncollected waste or overflowing bins |
| 💧 | `WATER_LEAK` | Water leak | Burst pipes, leaking mains or wasted water |
| 💡 | `STREETLIGHT` | Streetlight | Lights that are dead, flickering or on all day |
| 🚦 | `TRAFFIC_SIGNAL` | Traffic signal | Signals stuck, dark or facing the wrong way |
| 🌊 | `BLOCKED_DRAIN` | Blocked drain | Clogged drains, sewage backup or standing water |
| 🚯 | `ILLEGAL_DUMPING` | Illegal dumping | Rubble, waste or debris dumped where it should not be |
| 🧱 | `BROKEN_FOOTPATH` | Broken footpath | Cracked paving, missing slabs or blocked walkways |
| 🌳 | `FALLEN_TREE` | Tree hazard | Fallen branches or trees leaning over the road |
| 🪧 | `DAMAGED_PROPERTY` | Public property | Damaged benches, bus stops, railings or signage |
| 🐕 | `STRAY_ANIMALS` | Stray animals | Stray or injured animals needing attention |
| 📌 | `OTHER` | Something else | Anything that does not fit the categories above |

---

## 🏆 Gamification: Civic Coins, Reputation & Medals

<div align="center">
  <img src="./mycity_assets/gamification-rewards.svg" alt="Animated hexagonal achievement medals and Civic Coin reward system" width="100%"/>
</div>

<br/>

MyCity separates **Reputation Score** (permanent civic standing) from **Civic Coins** (an auditable, spendable balance tracked toward the `500`-coin reward threshold):

### Civic Coin Payout Rules (`lib/coins.ts`)

| Event (`CoinReason`) | Payout | Reference Key (`issueId`) | Idempotency Guarantee |
|:---|:---:|:---|:---|
| `REPORT_FILED` | **+10 coins** | Report `id` | `@@unique([userId, reason, issueId])` ensures each report pays once |
| `UPVOTE_CAST` | **+2 coins** | Report `id` | Paid only for backing *other* citizens' reports; unique per user + issue |
| `BADGE_EARNED` | **+25 coins** | `BadgeType` enum | Each badge pays once atomically alongside `+10` reputation |
| `REPORT_RESOLVED` | **+50 coins** | Report `id` | Awarded to the original reporter when an authority closes with proof |
| `REDEMPTION` / `ADJUSTMENT` | Negative / Custom | Unique redemption key | Reserved ledger types for future gift-card redemptions & manual adjustments |

> Every coin award executes inside a single `prisma.$transaction` creating the `CoinTransaction` ledger entry and incrementing `User.coins` together so the cached balance and ledger can never drift.

### Animated Hexagonal Achievement Medals (`lib/badges.ts`, `components/BadgeMedal.tsx`)

| Medal | Enum (`BadgeType`) | Visual Theme | Unlock Condition | Rewards |
|:---|:---|:---|:---|:---|
| **First Responder** | `REPORTER_1` | Bronze / Amber hex + Map Pin | File your first civic issue report | **+25 Coins**, **+10 Reputation** |
| **Community Pillar** | `SUPPORTER_10` | Silver-Blue hex + Rising Chevrons | Back 10 reports filed by other citizens | **+25 Coins**, **+10 Reputation** |
| **Impact Hero** | `RESOLVER_1` | Gold-Emerald hex + Wrench & Check | Have one of your reported issues resolved | **+25 Coins**, **+10 Reputation** |

---

## 🧱 System Architecture & Tech Stack

<div align="center">
  <img src="./mycity_assets/architecture-flow.svg" alt="Animated MyCity full-stack system architecture diagram" width="100%"/>
</div>

<br/>

| Layer | Technology | Version | Purpose |
|:---|:---|:---:|:---|
| **Core Framework** | Next.js (App Router + `proxy.ts`) | `16.3.2` | Server Components, Server Actions, Route Handlers, RBAC Proxy, `next/font`, `next/image` |
| **UI Runtime** | React & React DOM | `19.2.8` | Concurrent rendering, `useTransition`, streaming Suspense loading states |
| **Language** | TypeScript | `5.9.3` | Strict typing (`strict: true`) across server, client, Prisma, and NextAuth augmentation |
| **Database & ORM** | PostgreSQL (Neon) + Prisma | `5.22.0` | Relational schema, pooled + direct migration URLs, transactional coin/badge writes |
| **Authentication** | NextAuth.js + Prisma Adapter + `bcryptjs` | `4.24.15` | JWT sessions with live DB role/avatar sync, Google OAuth, GitHub OAuth, Credentials |
| **Validation** | Zod | `3.22.4` | Shared validation schemas for registration, issue creation, resolution, profile & roles |
| **AI Vision** | Gemini 2.5 Flash / OpenAI `gpt-4o-mini` | REST API | Photo-to-report classification, title/description drafting & severity assessment |
| **Media CDN** | Cloudinary (`cloudinary` v2) | `1.41.3` | Signed direct browser-to-CDN uploads (`mycity/issues`, `mycity/proofs`, `mycity/avatars`) |
| **Maps & Geolocation** | Leaflet + React-Leaflet + OpenStreetMap + Nominatim | `1.9.4` / `5.0.0` | Interactive city map view, report pin picker, GPS lookup, free reverse geocoding |
| **Styling & Primitives** | Tailwind CSS + Radix UI + CVA + Lucide + `next-themes` | `3.4.19` | Glassmorphic light/dark HSL tokens, accessible dialogs/toasts/avatars |
| **Linting & Formatting** | ESLint 9 Flat Config + `eslint-config-next` | `9.18.0` / `16.3.2` | Core Web Vitals & TypeScript lint rules |

---

## 🗄️ Database Schema & Data Models

Defined in [`prisma/schema.prisma`](prisma/schema.prisma) with PostgreSQL migrations in [`prisma/migrations/`](prisma/migrations).

```mermaid
erDiagram
    User ||--o{ Issue : "authors"
    User ||--o{ Upvote : "casts"
    User ||--o{ Badge : "earns"
    User ||--o{ CoinTransaction : "accrues"
    User ||--o{ Account : "links OAuth"
    User ||--o{ Session : "holds"
    Issue ||--o{ Upvote : "receives"

    User {
        string id PK
        string name
        string email UK
        string username UK
        string password
        string image
        string bio
        string location
        Role role
        int reputationScore
        int coins
        datetime createdAt
    }

    Issue {
        string id PK
        string title
        string description
        IssueCategory category
        float locationLat
        float locationLng
        string address
        string photoUrl
        string proofPhotoUrl
        IssueStatus status
        string authorId FK
        datetime createdAt
    }

    Upvote {
        string id PK
        string issueId FK
        string userId FK
        datetime createdAt
    }

    Badge {
        string id PK
        string name
        BadgeType type
        string userId FK
        datetime createdAt
    }

    CoinTransaction {
        string id PK
        string userId FK
        int amount
        CoinReason reason
        string issueId
        datetime createdAt
    }
```

<details>
<summary><strong>View all Enums, Unique Constraints & Indexes</strong></summary>

- **Enums**:
  - `Role`: `CITIZEN` | `AUTHORITY` | `ADMIN`
  - `IssueCategory`: `POTHOLE` | `GARBAGE` | `WATER_LEAK` | `STREETLIGHT` | `TRAFFIC_SIGNAL` | `BLOCKED_DRAIN` | `ILLEGAL_DUMPING` | `BROKEN_FOOTPATH` | `FALLEN_TREE` | `DAMAGED_PROPERTY` | `STRAY_ANIMALS` | `OTHER`
  - `IssueStatus`: `PENDING` | `VALIDATED` | `IN_PROGRESS` | `RESOLVED`
  - `BadgeType`: `REPORTER_1` | `SUPPORTER_10` | `RESOLVER_1`
  - `CoinReason`: `REPORT_FILED` | `REPORT_RESOLVED` | `UPVOTE_CAST` | `BADGE_EARNED` | `REDEMPTION` | `ADJUSTMENT`
- **Key Unique Constraints**:
  - `User.email` (`@unique`), `User.username` (`@unique` — nullable for OAuth sign-ups)
  - `Upvote`: `@@unique([issueId, userId])` — prevents duplicate voting even under race conditions
  - `Badge`: `@@unique([type, userId])` — guarantees one-time badge awards
  - `CoinTransaction`: `@@unique([userId, reason, issueId])` — idempotent reward payouts
  - `Account`: `@@unique([provider, providerAccountId])`
- **Performance Indexes**:
  - `User(coins)`, `Issue(authorId)`, `Issue(status)`, `Issue(createdAt)`, `Upvote(userId)`, `Badge(userId)`, `CoinTransaction(userId, createdAt)`

</details>

---

## 🔌 Routes, Server Actions & API Reference

### App Routes & Role-Based Access (`proxy.ts`)

| Route | Access Level | Rendering | Purpose |
|:---|:---|:---:|:---|
| `/` | Public (Landing) / Signed-In (Feed & Map) | Dynamic RSC | Landing page when signed out; 2-column Civic Social Stream + Map when signed in |
| `/leaderboard` | Public | Dynamic RSC | City-wide Civic Coin rankings & earning rules |
| `/login`, `/register` | Public | Dynamic RSC | Email/password & conditional Google/GitHub OAuth authentication |
| `/report` | Signed-In (`CITIZEN` / `AUTHORITY` / `ADMIN`) | Dynamic RSC | 3-step Photo & AI → Details → Location wizard |
| `/dashboard` | Signed-In | Dynamic RSC | Personal KPIs, status pipeline, checklist, coin ledger & tabbed report tracker |
| `/issue/[id]` | Signed-In | Dynamic RSC | Full report dossier, zoomable photo lightbox, embedded map, tracker & proof |
| `/profile` | Signed-In | Dynamic RSC | Identity profile, Coin Wallet, badges & profile editor |
| `/authority` | `AUTHORITY` or `ADMIN` | Client + RSC Layout | Validated / In Progress / Resolved queue with proof-photo closure |
| `/admin` | `ADMIN` only | Dynamic RSC | Platform analytics charts & inline user role management |
| `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` | Public | Metadata Routes | SEO crawl directives, sitemap & web app manifest |

### REST API Endpoints

| Method & Endpoint | Auth / Role | Request / Query | Response & Status Codes |
|:---|:---|:---|:---|
| `GET /api/issues` | Signed-In | `?status=&category=&authorId=&sort=newest\|most_upvoted` | `200` Issue list with author & upvote count; `400` unknown filter; `401` unauthenticated |
| `POST /api/issues/[id]/upvote` | Signed-In | — | `200 { success, voteCount }` (auto-escalates at 5 votes, awards `+2` coins + checks `SUPPORTER_10`); `403` self-vote; `404` missing; `409` already voted |
| `PATCH /api/issues/[id]/resolve` | `AUTHORITY` / `ADMIN` | `{ action: "start" \| "resolve", proofPhotoUrl? }` | `200` Updated issue (on `resolve`, awards reporter `+50` coins + `RESOLVER_1`); `400` validation; `403` forbidden; `404` missing; `409` invalid stage transition |
| `POST /api/ai/analyze-issue` | Signed-In | `{ imageUrl, categoryHint?, addressHint? }` | `200 { mode, provider, note?, suggestion: { category, title, description, severity } }`; `400` untrusted URL; `401` unauthenticated |
| `GET /api/upload` | Signed-In (`proof` requires `AUTHORITY`/`ADMIN`) | `?kind=issue\|proof\|avatar` | `200` Signed Cloudinary upload parameters (`signature`, `timestamp`, `folder`, `apiKey`, `cloudName`); `400` / `401` / `403` / `503` |
| `PATCH /api/admin/users/[id]/role` | `ADMIN` only | `{ role: "CITIZEN" \| "AUTHORITY" \| "ADMIN" }` | `200` Updated user summary; `400` invalid role or self-demotion; `403` forbidden; `404` not found |
| `GET /api/health` | Public | — | `200` (`status: "ok"`) or `503` (`status: "degraded"`) with DB connectivity, upload status & active AI provider |
| `GET/POST /api/auth/[...nextauth]` | Public | NextAuth v4 handlers | OAuth callbacks, credentials sign-in, session & CSRF endpoints |

### Server Actions

| Module | Function | Purpose |
|:---|:---|:---|
| [`lib/actions.ts`](lib/actions.ts) | `registerUser(formData)` | Validates via `RegisterSchema`, hashes password (`bcryptjs` cost 12), creates `CITIZEN` user |
| [`lib/actions.ts`](lib/actions.ts) | `createIssue(formData)` | Validates via `CreateIssueSchema`, inserts `Issue`, awards `+10` coins (`REPORT_FILED`) & checks `REPORTER_1` badge, revalidates routes |
| [`lib/profile-actions.ts`](lib/profile-actions.ts) | `updateProfile(formData)` | Validates via `UpdateProfileSchema`, updates session user's `name`, `username`, `bio`, `location`, and `image` |

---

## 📁 Project Directory Structure

```text
mycity/
├── app/
│   ├── (admin)/
│   │   ├── layout.tsx                   # ADMIN guard + Navbar/Footer shell
│   │   └── admin/page.tsx               # User counts, analytics charts & inline role manager
│   ├── (authority)/
│   │   ├── layout.tsx                   # AUTHORITY/ADMIN guard, metadata & shell
│   │   └── authority/page.tsx           # Tabbed Validated / In Progress / Resolved queue
│   ├── (auth)/
│   │   ├── layout.tsx                   # Centered glass card + ThemeToggle shell
│   │   ├── login/page.tsx               # Sign-in page with callbackUrl sanitizer & OAuth error banner
│   │   └── register/page.tsx            # Account registration page
│   ├── (main)/
│   │   ├── layout.tsx                   # Navbar + Footer shell
│   │   ├── loading.tsx                  # Streaming 2-column feed skeleton
│   │   ├── page.tsx                     # Signed-out LandingHero OR signed-in Civic Social Stream / Map
│   │   ├── dashboard/page.tsx           # Personal KPIs, pipeline, checklist, coin ledger & report tabs
│   │   ├── issue/[id]/page.tsx          # Split detail page, lightbox, map, tracker & proof photo
│   │   ├── leaderboard/page.tsx         # Public Civic Coin rankings + "Your standing"
│   │   ├── profile/page.tsx             # Profile overview, CoinWallet, badges & ProfileForm
│   │   └── report/page.tsx              # Protected 3-step report wizard entry
│   ├── api/
│   │   ├── admin/users/[id]/role/route.ts # Admin inline role promotion/demotion API
│   │   ├── ai/analyze-issue/route.ts    # Gemini 2.5 Flash / OpenAI Vision / Smart Draft API
│   │   ├── auth/[...nextauth]/route.ts  # NextAuth handler
│   │   ├── health/route.ts              # Production readiness & DB health check
│   │   ├── issues/route.ts              # Authenticated issue list API (status, category, author, sort)
│   │   ├── issues/[id]/resolve/route.ts # Atomic authority start/resolve transitions + proof photo
│   │   ├── issues/[id]/upvote/route.ts  # Optimistic upvote API + 5-vote auto-escalation
│   │   └── upload/route.ts              # Signed Cloudinary direct upload signature issuer
│   ├── error.tsx                        # Global client error boundary
│   ├── globals.css                      # Light/dark HSL design tokens, glass utilities & keyframes
│   ├── layout.tsx                       # Inter, Plus Jakarta Sans & JetBrains Mono fonts + Providers
│   ├── loading.tsx                      # Root animated radar/orbit loading screen
│   ├── manifest.ts                      # Web App Manifest (/manifest.webmanifest)
│   ├── not-found.tsx                    # Animated 404 map-pin page
│   ├── robots.ts                        # Search engine robots.txt rules
│   └── sitemap.ts                       # Dynamic XML sitemap
├── components/
│   ├── ReportForm/                      # index.tsx, Step3Photo (Step 1), Step1Details (Step 2), Step2Location (Step 3), StepIndicator
│   ├── admin/                           # PlatformStats.tsx, UserRow.tsx
│   ├── auth/                            # LoginForm.tsx, RegisterForm.tsx, OAuthButtons.tsx
│   ├── dashboard/                       # DashboardTabs.tsx
│   ├── home/                            # LandingHero, FeedComposer, FeedFilters, FeedSearch, FeedPostCard, FeedShareButton, FeedSidebar, IssueMapView, IssueMapCanvas
│   ├── profile/                         # CoinWallet.tsx, ProfileForm.tsx
│   ├── ui/                              # avatar, badge, button, dialog, input, label, textarea, toast, toaster
│   ├── AuthorityCard.tsx                # Queue item + proof-of-resolution upload dialog
│   ├── BadgeDisplay.tsx & BadgeMedal.tsx # Badge grid + animated hexagonal SVG medals
│   ├── Footer.tsx & Navbar.tsx          # Auth-aware navigation & mobile drawer
│   ├── IssueLocationMap.tsx & IssuePhotoViewer.tsx # Embedded single-pin map & zoomable lightbox
│   ├── Logo.tsx, Providers.tsx, RoleBadge.tsx, ShareIssueButton.tsx, StatusTracker.tsx, ThemeToggle.tsx, UpvoteButton.tsx
│   └── MapCanvas.tsx & MapPicker.tsx    # Client-only Leaflet location picker + Nominatim geocoder
├── hooks/
│   └── use-toast.ts                     # Lightweight toast store
├── lib/
│   ├── actions.ts                       # registerUser & createIssue Server Actions
│   ├── auth.ts & auth-errors.ts         # NextAuth config, live DB role sync & error descriptions
│   ├── badges.ts & coins.ts             # Transactional badge & idempotent Civic Coin ledger helpers
│   ├── cloudinary.ts & upload-client.ts # Server signing & client direct-upload utilities
│   ├── constants.ts                     # UPVOTE_THRESHOLD (5), 12 categories, statuses, badges, upload limits
│   ├── home-data.ts & profile-data.ts   # Optimized Server Component Prisma loaders
│   ├── prisma.ts                        # Singleton PrismaClient + typed error code helpers (P1xxx / P2002)
│   ├── profile-actions.ts               # updateProfile Server Action
│   ├── utils.ts                         # cn() Tailwind class merge helper
│   └── validations.ts                   # Centralized Zod schemas & image host allowlist
├── mycity_assets/                       # 5 custom animated SVG assets for README documentation
├── prisma/
│   ├── migrations/                      # Versioned PostgreSQL migrations
│   ├── schema.prisma                    # Relational data model
│   └── seed.js                          # Idempotent demo account seeder (Citizen, Authority, Admin)
├── public/
│   └── mycity.png                       # Single source of truth for app icon, navbar mark & OG metadata
├── .env.example                         # Copy-ready environment variable template
├── eslint.config.mjs                    # ESLint 9 flat config
├── next.config.js                       # Strict mode & Cloudinary/Google/GitHub remotePatterns
├── package.json                         # Scripts & dependencies
├── proxy.ts                             # Next.js 16 RBAC route protection proxy
└── tailwind.config.js                   # Custom color tokens, font families & animations
```

---

## 🎨 Design System, Theming & Motion

MyCity uses semantic HSL CSS variables in [`app/globals.css`](app/globals.css) powered by `next-themes` (`class` strategy on `<html>`) and three self-hosted Google Fonts loaded in [`app/layout.tsx`](app/layout.tsx): **Inter** (`--font-sans`), **Plus Jakarta Sans** (`--font-display`), and **JetBrains Mono** (`--font-mono`).

### Semantic Theme Tokens

| Token | Light Mode (`:root`) | Dark Mode (`.dark`) | Visual Role |
|:---|:---:|:---:|:---|
| `--background` | `210 40% 98%` | `222 47% 5%` | Canvas with ambient radial sky & emerald page glows |
| `--foreground` | `222 47% 11%` | `213 31% 91%` | High-contrast body & heading text |
| `--primary` | `217 85% 42%` | `199 89% 60%` | Civic blue / sky accent (≥4.5:1 contrast in light mode) |
| `--card` / `--surface` | `0 0% 100%` (opaque) | `0 0% 100% / 0.03` (glass) | Crisp elevated cards in light; frosted glassmorphism in dark |
| `--border` | `214 32% 88%` | `222 47% 14%` | Hairline structural borders |
| `--destructive` | `0 72% 45%` | `0 84% 60%` | Destructive buttons & validation errors |
| `--tile-filter` | `none` | `invert(1) hue-rotate(200deg) brightness(0.85) saturate(0.8)` | Automatically adapts OpenStreetMap tiles to dark mode |

### Motion System (`prefers-reduced-motion` Compliant)

All decorative motion automatically disables when the user enables *Reduce Motion* in their OS:

| Animation / Utility | Keyframe | Where Used |
|:---|:---|:---|
| `.wordmark` | `wordmark-pan` (`9s`) | Animated sky-to-emerald gradient across the `MyCity` brand wordmark |
| `.animate-fade-in` | `fade-in` (`0.4s`) | Staggered entrance on feed posts, cards & skeletons |
| `.animate-ripple` / `.animate-orbit` | `ripple` / `orbit` | Radar pulse rings & orbiting beacon on `app/loading.tsx` |
| `.animate-sweep` / `.animate-hop` | `sweep` / `hop` | Indeterminate loading progress bar & hopping dots |
| `.animate-drift` / `.animate-drop-in` | `drift` / `drop-in` | Floating background map pins & dropping `404` numerals |
| `.animate-badge-halo` / `glare` / `pop` / `twinkle` | Medal suite | Rotating conic aura, diagonal sheen, pop-in & sparkles on earned medals |
| `.animate-pulse-slow` / `.skeleton` / `.float` | Status & loading | Active lifecycle stage ring, dual-theme shimmer & ambient icon lift |

---

## 🔐 Security, Validation & Resilience

- **Defense-in-Depth RBAC** — enforced at **three** layers: edge request interception in [`proxy.ts`](proxy.ts), Server Component layout redirects (`app/(authority)/layout.tsx`, `app/(admin)/layout.tsx`), and session role checks inside every API route & Server Action.
- **Live Session Sync** — `lib/auth.ts` refreshes `role`, `name`, and `image` from PostgreSQL inside the JWT callback so role promotions and avatar updates take effect immediately without forcing re-login.
- **Atomic State Machine & Idempotency** — issue transitions validate the current status inside Prisma `updateMany` `WHERE` clauses; upvotes, badges, and coin awards rely on database unique constraints (`P2002`) so double-clicks and retries never corrupt state or double-pay coins.
- **Signed Media & Host Allowlist** — Cloudinary upload signatures lock the destination folder (`mycity/issues`, `mycity/proofs`, `mycity/avatars`) and allowed image formats (`jpg,jpeg,png,webp`). Both `lib/validations.ts` (`isAllowedImageUrl`) and `next.config.js` (`remotePatterns`) restrict image URLs strictly to `res.cloudinary.com`, `lh3.googleusercontent.com`, and `avatars.githubusercontent.com`.
- **Open-Redirect & Credential Safety** — `/login` sanitizes `?callbackUrl=` to internal paths/same-origin only; passwords use `bcryptjs` (cost factor 12) and require ≥8 characters, an uppercase letter, and a number.
- **Graceful Degradation** — database outages never white-screen the app: `lib/prisma.ts` classifies `P1xxx` codes, data loaders return `null` with actionable recovery banners, `app/error.tsx` catches unexpected faults with a retry button, and AI Vision falls back cleanly to Smart Draft when no API key is configured.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `20+` and **npm** `10+`
- A **PostgreSQL** database (recommended: free serverless tier on [Neon](https://neon.tech))
- A **Cloudinary** account for signed image uploads ([cloudinary.com](https://cloudinary.com))
- *(Optional)* A free **Gemini API key** from [Google AI Studio](https://aistudio.google.com) (or OpenAI key) for live AI Vision photo drafting, plus Google / GitHub OAuth apps

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/manishmotirale/mycity.git
cd mycity
npm install
```

> `postinstall` automatically runs `prisma generate`.

### 2. Configure Environment Variables

Copy the template and fill in your credentials (never commit `.env`):

```bash
cp .env.example .env
```

| Variable | Required | Description / Where to Get It |
|:---|:---:|:---|
| `DATABASE_URL` | **Yes** | Pooled PostgreSQL connection string (Neon pooled URL) |
| `DIRECT_URL` | **Yes** | Direct (non-pooled) PostgreSQL URL used by `prisma migrate` |
| `NEXTAUTH_SECRET` | **Yes** | Random 32-byte secret (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | **Yes** | App base URL — `http://localhost:3001` locally |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | **Yes** | Cloudinary Cloud Name (for browser direct upload URL) |
| `CLOUDINARY_API_KEY` | **Yes** | Cloudinary API Key (server-side signature generation) |
| `CLOUDINARY_API_SECRET` | **Yes** | Cloudinary API Secret (server-side HMAC signing) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Google Cloud OAuth 2.0 — callback: `http://localhost:3001/api/auth/callback/google` |
| `GITHUB_ID` / `GITHUB_SECRET` | Optional | GitHub OAuth App — callback: `http://localhost:3001/api/auth/callback/github` |
| `GEMINI_API_KEY` | Optional | Enables live **Gemini 2.5 Flash** Vision photo recognition in `/report` |
| `OPENAI_API_KEY` | Optional | Secondary **OpenAI `gpt-4o-mini`** Vision provider if Gemini is unset |

### 3. Run Database Migrations & Seed Demo Accounts

```bash
npx prisma migrate deploy
npm run db:seed
```

The idempotent seed script (`prisma/seed.js`) provisions three ready-to-test accounts:

| Role | Email | Password | What to Test |
|:---|:---|:---|:---|
| **Citizen** | `citizen@mycity.dev` | `Citizen@123` | File a report with AI Vision, pin on map, upvote neighbours, check Dashboard & Coins |
| **Authority** | `authority@mycity.dev` | `Authority@123` | Open `/authority`, start work on validated issues, upload proof photo to resolve |
| **Admin** | `admin@mycity.dev` | `Admin@1234` | Open `/admin`, inspect status/category analytics & fix rate, change user roles inline |

### 4. Start the Development Server

```bash
npm run dev
```

Open **[http://localhost:3001](http://localhost:3001)** (and verify readiness at `http://localhost:3001/api/health`).

### Available Scripts

| Command | Action |
|:---|:---|
| `npm run dev` | Starts Next.js 16 dev server on port **`3001`** |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Runs the production server |
| `npm run lint` | Runs ESLint 9 (`eslint .`) with Next.js Core Web Vitals + TypeScript rules |
| `npm run db:seed` | Seeds the Citizen, Authority, and Admin demo accounts |
| `npx prisma studio` | Opens Prisma's visual database browser |
| `npx tsc --noEmit` | Runs strict TypeScript type-checking |

<details>
<summary><strong>Troubleshooting Common Setup Issues</strong></summary>

- **"Database not reachable" banner** — verify `DATABASE_URL` and `DIRECT_URL` in `.env`, and make sure your Neon database branch is active (not paused).
- **OAuth callback error (`OAuthCallback`)** — confirm your Google/GitHub redirect URI matches `NEXTAUTH_URL` (`http://localhost:3001/api/auth/callback/<provider>`).
- **Photo upload returns `503`** — set all three Cloudinary variables (`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) and restart `npm run dev`.
- **AI Vision shows "Smart Draft"** — add a free `GEMINI_API_KEY` (or `OPENAI_API_KEY`) to `.env` and restart the server.

</details>

---

## ☁️ Production Deployment Checklist

1. **Database**: Create a production PostgreSQL database on [Neon](https://neon.tech) and run `npx prisma migrate deploy`.
2. **Hosting (Vercel)**: Import the repository, set all required environment variables from `.env.example`, and set `NEXTAUTH_URL` to your production domain (`https://your-domain.com`).
3. **OAuth Callbacks**: Register `https://your-domain.com/api/auth/callback/google` and `https://your-domain.com/api/auth/callback/github` in your OAuth apps.
4. **Verify Health**: Confirm `GET https://your-domain.com/api/health` returns `200 OK` with `"database": "connected"` and `"uploads": "cloudinary"`.

---

## 🔮 Roadmap & Contributing

### Future Scope
- 🧠 Spatial duplicate-report detection near existing pinned issues
- 🔥 Neighbourhood civic-issue density heatmaps
- 🔔 Real-time status & resolution push/email notifications
- 🎁 Live Civic Coin gift-card & local partner redemption flow (`CoinReason.REDEMPTION`)
- 🌐 Multi-language UI & localized reporting
- 📱 Offline-first PWA camera capture & background sync

### Contributing

1. **Fork** the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep changes aligned with the existing HSL design tokens, accessibility guidelines, and Zod validation conventions.
3. Verify locally before opening a pull request:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
4. Open a **Pull Request** describing the motivation, changes, and screenshots if UI changed.

---

<div align="center">

<img src="./mycity_assets/wave-footer.svg" alt="Build Better Cities. Together. — Animated wave footer" width="100%"/>

<br/>

⭐ **Star the repository if you believe in transparent, community-driven cities.**

</div>
