# CampusConnect Hub

A full-featured campus social platform for students and admins — built with React, Vite, Tailwind CSS, and Firebase. Connects students through real-time notice boards, doubt forums, resource sharing, and personalized portfolios.

## Features

### Authentication
- Email/Password registration and login via Firebase Authentication
- First registered user is automatically granted **Admin** role
- Persistent auth state — stay logged in across sessions

### Role System
- **Admin:** Can post and delete notices; full access to all modules
- **Student:** Can post forum questions, share resources, edit profile; read-only on notices

### Real-time Notice Board
- Admins post announcements with priority levels: Normal, Important, Urgent
- Color-coded priority badges (green / amber / red)
- All updates sync live to every connected client via Firestore `onSnapshot`

### Doubt Forum
- Post questions with tags and descriptions
- Reply to any question in real-time
- Thread view with reply count and timestamps
- Full-text search across questions

### Resource Sharing
- Share study materials with a download link
- Categories: Notes, Tutorial, Assignment, Reference
- Filter by category; grid layout for easy browsing
- Any logged-in user can contribute

### Student Portfolio
- Profile cards for every registered student
- Displays: avatar, name, department, year, bio, skills
- Search by name or skill
- Inline profile editing (bio, skills, department, year)
- Click any card for full profile detail

### Dashboard
- Live statistics: total notices, open doubts, resources, students
- Recent activity feed (latest notices + doubts)
- Admin badge prominently shown for admin users

## Technical Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite 7 |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Routing | Wouter |
| Animation | Framer Motion |
| Forms | React Hook Form + Zod |
| Auth | Firebase Authentication (Email/Password) |
| Database | Firebase Firestore (real-time) |
| Notifications | Sonner |
| Icons | Lucide React |
| Language | TypeScript |

## Project Structure

```
artifacts/campusconnect/src/
├── lib/
│   ├── firebase.ts          # Firebase app init (auth + firestore)
│   └── firestore.ts         # Firestore helper wrappers
├── contexts/
│   └── AuthContext.tsx      # Auth state + real-time user profile
├── pages/
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── Notices.tsx
│   ├── Forum.tsx
│   ├── ForumThread.tsx
│   ├── Resources.tsx
│   └── Portfolio.tsx
├── components/
│   ├── Layout.tsx            # Sidebar + navbar shell
│   ├── Sidebar.tsx
│   ├── ProtectedRoute.tsx    # Auth guard
│   ├── NoticeCard.tsx
│   ├── ForumCard.tsx
│   ├── ResourceCard.tsx
│   ├── ProfileCard.tsx
│   └── LoadingSkeleton.tsx
├── App.tsx                   # Routes + providers
└── index.css                 # Dark theme CSS variables
```

## Firestore Data Model

| Collection | Document fields |
|---|---|
| `users/{uid}` | uid, email, displayName, role, bio, department, year, skills, avatarColor, createdAt |
| `notices/{id}` | title, content, authorName, authorId, priority, createdAt |
| `doubts/{id}` | title, description, authorName, authorId, tags, createdAt, replyCount |
| `doubts/{id}/replies/{replyId}` | content, authorName, authorId, createdAt |
| `resources/{id}` | title, description, category, subject, link, uploaderName, uploaderId, createdAt |

## Firebase Setup

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Email/Password** under Authentication → Sign-in methods
3. Create a **Firestore** database (start in test mode for development)
4. Add your web app config to the following environment variables:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm --filter @workspace/campusconnect run dev
```

## Deployment

This project is ready to deploy via Replit's built-in Publish flow. All environment variables are managed through Replit Secrets and are automatically available in production.

For GitHub deployment:
1. Copy this repo to GitHub
2. Set the environment variables above in your hosting provider
3. Build command: `pnpm --filter @workspace/campusconnect run build`
4. Output directory: `artifacts/campusconnect/dist/public`

## Making a User Admin

The **first user to register** is automatically assigned the `admin` role. For subsequent users, update their role in Firestore:

```
users/{uid} → role: "admin"
```

## License

MIT
