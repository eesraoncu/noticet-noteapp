# NoteApp - AI-Powered Smart Note Taking Application

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Expo-54-000020?style=for-the-badge&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
</p>

<p align="center">
  <a href="./README_TR.md">Turkce README icin tiklayiniz</a>
</p>

---

## Overview

NoteApp is a full-stack, AI-powered note-taking mobile application built with **React Native (Expo)** and a **Node.js/Express** backend. It leverages **Google Gemini 2.5 Flash** to provide intelligent note improvement, summarization, and smart tagging features. The app supports offline caching, encrypted storage, multi-theme UI, Markdown editing, and more.

---

## Features

### Core Features
- **Create, Read, Update, Delete** notes with real-time sync
- **Markdown Editor** with live preview toggle
- **Full-text Search** across titles, content, and tags
- **Tags & Filters** — organize notes by tags, favorites, or pinned status
- **Soft Delete & Trash** — recover deleted notes or permanently remove them
- **Pinned Notes Widget** — quick access to important notes on the dashboard

### AI-Powered Features (Google Gemini 2.5 Flash)
- **Improve** — Fix grammar, spelling, and punctuation while preserving original meaning
- **Summarize** — Generate concise summaries of long notes
- **Smart Tags** — Auto-generate relevant tags from note content

### Security & Privacy
- **JWT Authentication** — Secure token-based auth with 30-day expiry
- **Password Hashing** — bcrypt with 12 salt rounds
- **Hidden Notes** — PIN-protected private notes
- **Encrypted Storage** — Sensitive data stored with encryption
- **Secure Token Storage** — Expo SecureStore for auth tokens

### User Experience
- **4 Themes** — Default (Pink-Purple), Dark, Vintage (Sepia), Neon
- **Material Design 3** — Modern UI with React Native Paper
- **Offline Support** — Local caching with pending sync queue
- **Attachments** — Images (gallery/camera), documents, drawings
- **Drawing Canvas** — Freehand drawing with pen customization
- **Onboarding** — 3-slide animated introduction
- **Local Notifications** — Reminders and alerts

### Authentication
- **Email/Password** — Traditional authentication
- **Google Sign-In** — Firebase integration (ready)
- **Apple Sign-In** — iOS native auth (ready)

---

## Tech Stack

### Mobile App (Frontend)

| Technology | Purpose |
|---|---|
| React Native 0.81 | Cross-platform mobile framework |
| Expo 54 | Development platform & tooling |
| TypeScript 5.9 | Type-safe development |
| React Navigation | Stack-based navigation |
| React Native Paper | Material Design 3 UI components |
| Axios | HTTP client with interceptors |
| Zustand | Lightweight state management |
| AsyncStorage | Local data persistence |
| Expo SecureStore | Encrypted credential storage |
| Firebase Auth | Google/Apple Sign-In |
| Expo Image Picker | Camera & gallery access |
| Expo Notifications | Local push notifications |
| React Native Signature Canvas | Drawing feature |
| React Native Markdown Display | Markdown rendering |

### Backend (API Server)

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 4.18 | Web framework |
| TypeScript 5.9 | Type-safe development |
| MongoDB | NoSQL database |
| Mongoose 9.1 | ODM for MongoDB |
| Google Generative AI SDK | Gemini 2.5 Flash integration |
| JSON Web Token | Authentication |
| bcryptjs | Password hashing |
| Zod 4.3 | Request validation |
| Swagger UI Express | Interactive API documentation |
| dotenv | Environment variable management |
| tsx | TypeScript execution & hot reload |

---

## Project Structure

```
note-app-1/
├── backend/                          # Node.js/Express API server
│   ├── src/
│   │   ├── db/
│   │   │   └── connection.ts         # MongoDB connection manager
│   │   ├── middleware/
│   │   │   └── auth.ts               # JWT authentication middleware
│   │   ├── models/
│   │   │   ├── Note.ts               # Note schema & model
│   │   │   └── User.ts               # User schema & model
│   │   ├── routes/
│   │   │   ├── ai.ts                 # AI endpoints (improve, summarize)
│   │   │   ├── auth.ts               # Auth endpoints (register, login)
│   │   │   └── notes.ts              # Note CRUD + AI improve
│   │   ├── services/
│   │   │   └── gemini.ts             # Gemini AI service wrapper
│   │   ├── types/
│   │   │   └── express.d.ts          # TypeScript type extensions
│   │   ├── openapi.ts                # OpenAPI/Swagger specification
│   │   ├── server.ts                 # App entry point
│   │   └── validators.ts             # Zod validation schemas
│   ├── package.json
│   └── tsconfig.json
│
├── note-app-mobile/                   # React Native mobile app
│   ├── src/
│   │   ├── data/
│   │   │   ├── api/
│   │   │   │   ├── apiClient.ts      # Axios instance & interceptors
│   │   │   │   ├── authApi.ts        # Auth API calls
│   │   │   │   ├── config.ts         # API configuration
│   │   │   │   └── notesApi.ts       # Notes API calls
│   │   │   ├── auth/
│   │   │   │   └── firebaseAuth.ts   # Firebase auth (Google/Apple)
│   │   │   ├── config/
│   │   │   │   ├── appConfig.ts      # App configuration
│   │   │   │   └── firebaseConfig.ts # Firebase configuration
│   │   │   └── storage/
│   │   │       ├── authEvents.ts     # Auth state pub/sub
│   │   │       ├── hiddenNotesStorage.ts  # Hidden notes management
│   │   │       ├── notesStorage.ts   # Offline cache & sync queue
│   │   │       ├── pinStorage.ts     # PIN management
│   │   │       ├── secureStorage.ts  # Encrypted storage wrapper
│   │   │       ├── tokenStorage.ts   # Auth token storage
│   │   │       └── trashStorage.ts   # Trash management
│   │   ├── presentation/
│   │   │   ├── components/
│   │   │   │   ├── AIGlowButton.tsx  # Gradient AI button
│   │   │   │   ├── AttachmentPreview.tsx  # File preview
│   │   │   │   ├── GradientCard.tsx  # Elevated card
│   │   │   │   ├── SmartTag.tsx      # Colored tag chip
│   │   │   │   └── index.ts         # Component exports
│   │   │   ├── navigation/
│   │   │   │   └── AppNavigator.tsx  # Stack navigator
│   │   │   ├── screens/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── LoginScreen.tsx
│   │   │   │   │   └── RegisterScreen.tsx
│   │   │   │   ├── notes/
│   │   │   │   │   ├── DashboardScreen.tsx
│   │   │   │   │   ├── DrawingScreen.tsx
│   │   │   │   │   ├── HiddenNotesScreen.tsx
│   │   │   │   │   ├── NoteEditorScreen.tsx
│   │   │   │   │   └── TrashScreen.tsx
│   │   │   │   ├── onboarding/
│   │   │   │   │   └── OnboardingScreen.tsx
│   │   │   │   └── settings/
│   │   │   │       └── ThemeSelectorScreen.tsx
│   │   │   └── theme/
│   │   │       ├── theme.ts          # Design tokens
│   │   │       ├── themeContext.tsx   # Theme provider
│   │   │       ├── themeStore.ts     # Zustand theme store
│   │   │       └── themes.ts         # Theme definitions
│   │   ├── types/
│   │   │   └── index.ts             # Type definitions
│   │   └── utils/
│   │       ├── attachments.ts        # File picker utilities
│   │       ├── encryption.ts         # Encryption helpers
│   │       └── notifications.ts      # Local notifications
│   ├── App.tsx                       # Root component
│   ├── app.json                      # Expo config
│   ├── index.ts                      # Entry point
│   └── package.json
│
└── README.md
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | No | Register a new user |
| `POST` | `/api/auth/signin` | No | Sign in with credentials |
| `PUT` | `/api/auth/pin` | No | Update hidden notes PIN |

### Notes
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/notes` | Yes | List all notes (paginated, sortable) |
| `GET` | `/api/notes/favorites` | Yes | List favorite notes |
| `GET` | `/api/notes/trash` | Yes | List trashed notes |
| `GET` | `/api/notes/search?q=...` | Yes | Search notes |
| `GET` | `/api/notes/:id` | Yes | Get a single note |
| `POST` | `/api/notes` | Yes | Create a new note |
| `PUT` | `/api/notes/:id` | Yes | Update a note |
| `POST` | `/api/notes/:id/improve` | Yes | AI-improve a note |
| `DELETE` | `/api/notes/:id` | Yes | Soft/hard delete a note |

### AI
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/ai/improve` | No | Improve content with AI |
| `POST` | `/api/ai/summarize` | No | Summarize content with AI |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/api-docs` | Swagger UI documentation |

---

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** or **yarn**
- **MongoDB** (Atlas or local)
- **Expo CLI** (`npm install -g expo-cli`)
- **Google Gemini API Key** ([Get one here](https://aistudio.google.com/app/apikey))
- **Android Studio** / **Xcode** (for emulator)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/note-app.git
cd note-app
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/noteapp
JWT_SECRET=your-secret-key-here
GEMINI_API_KEY=your-gemini-api-key
PORT=4000
CORS_ORIGIN=*
```

Start the development server:

```bash
npm run dev
```

The API will be available at `http://localhost:4000` and Swagger docs at `http://localhost:4000/api-docs`.

### 3. Mobile App Setup

```bash
cd note-app-mobile
npm install
```

Update the API base URL in `src/data/api/config.ts`:
- **Android Emulator:** `http://10.0.2.2:4000`
- **iOS Simulator:** `http://localhost:4000`
- **Physical Device:** `http://<your-ip>:4000`

Start the app:

```bash
npx expo start
```

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  Mobile App                      │
│  ┌───────────┐  ┌──────────┐  ┌──────────────┐ │
│  │  Screens  │  │Components│  │  Navigation  │ │
│  │ (UI Layer)│  │          │  │              │ │
│  └─────┬─────┘  └────┬─────┘  └──────────────┘ │
│        │              │                          │
│  ┌─────┴──────────────┴─────┐                   │
│  │      Data Layer          │                   │
│  │  ┌─────┐ ┌───────┐      │                   │
│  │  │ API │ │Storage│      │                   │
│  │  └──┬──┘ └───────┘      │                   │
│  └─────┼────────────────────┘                   │
└────────┼────────────────────────────────────────┘
         │ HTTPS (Axios)
┌────────┼────────────────────────────────────────┐
│        ▼       Backend API                       │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐ │
│  │  Routes  │→ │Middleware │→ │  Validators   │ │
│  └────┬─────┘  └──────────┘  └───────────────┘ │
│       │                                          │
│  ┌────┴─────┐  ┌──────────┐  ┌───────────────┐ │
│  │ Services │  │  Models   │→ │   MongoDB     │ │
│  │(Gemini AI)│ │(Mongoose) │  │   (Atlas)     │ │
│  └──────────┘  └──────────┘  └───────────────┘ │
└──────────────────────────────────────────────────┘
```

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key for JWT signing | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | Yes |
| `PORT` | Server port (default: 4000) | No |
| `CORS_ORIGIN` | Allowed CORS origins | No |

---

## Scripts

### Backend

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `npm run dev` | Start dev server with hot reload |
| `build` | `npm run build` | Compile TypeScript |
| `start` | `npm start` | Run production build |

### Mobile

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `npx expo start` | Start Expo dev server |
| `android` | `npx expo run:android` | Run on Android |
| `ios` | `npx expo run:ios` | Run on iOS |

---

## License

This project is licensed under the MIT License.
