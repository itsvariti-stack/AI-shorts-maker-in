# 🎬 ShortsAI Agent v2 — Production SaaS

> Full-stack AI-powered YouTube Shorts generator with authentication, MongoDB, Cloudinary storage, and a cinematic dark UI.

---

## ✨ What's New in v2

| Feature | Details |
|---|---|
| 🔐 **Auth System** | JWT + HTTP-only cookies, signup/login/logout |
| 👤 **User Accounts** | MongoDB per-user video library |
| 🔍 **Search & Filter** | Debounced search, sort by date/viral score |
| 🎥 **Video Player** | 9:16 modal player, download, subtitle preview |
| ☁️ **Cloudinary** | Cloud video/image storage |
| 🍞 **Toast Notifications** | Success/error/warning/info toasts |
| 🛡️ **Validation** | Joi schemas on every endpoint |
| ⚡ **Rate Limiting** | Separate limiters for auth vs API routes |
| 🗄️ **Graceful Fallback** | Runs without MongoDB using local JSON |

---

## 🚀 Quick Start (5 minutes)

### 1. Clone & install

```bash
git clone <repo-url> && cd shortsai

# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Configure environment

```bash
cp .env.example server/.env
# Edit server/.env with your API keys
```

**Minimum required keys to run:**
```env
JWT_SECRET=any-long-random-string
OPENAI_API_KEY=sk-...
```

Everything else is optional — the app falls back gracefully.

### 3. Run development servers

```bash
# Terminal 1 — API server (port 3001)
cd server && npm run dev

# Terminal 2 — React frontend (port 5173)
cd client && npm run dev
```

Open **http://localhost:5173** → Sign up → Start generating.

---

## 🗂️ Architecture

```
shortsai/
├── server/
│   ├── config/
│   │   └── db.js                  # MongoDB connection (graceful fallback)
│   ├── controllers/
│   │   ├── authController.js      # signup, login, logout, me
│   │   └── videoController.js     # CRUD + search/filter/sort
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verify, requireAuth, optionalAuth
│   │   ├── errorHandler.js        # Global error handler + AppError
│   │   └── validate.js            # Joi schemas + validation middleware
│   ├── models/
│   │   ├── User.js                # Mongoose user schema
│   │   └── Video.js               # Mongoose video schema + text index
│   ├── routes/
│   │   ├── auth.js                # POST /signup /login /logout GET /me
│   │   ├── videos.js              # GET POST PATCH DELETE /videos
│   │   ├── generate.js            # All AI generation endpoints
│   │   ├── export.js              # Video export
│   │   └── projects.js            # Legacy local-file projects
│   ├── services/
│   │   ├── openai.js              # GPT-4o hooks, script, metadata
│   │   ├── imageGen.js            # DALL-E / Stability AI
│   │   ├── videoGen.js            # Replicate SVD / Zeroscope
│   │   ├── tts.js                 # ElevenLabs + subtitle timing
│   │   └── cloudinary.js          # Upload images/videos
│   ├── utils/
│   │   └── projectStore.js        # Local JSON fallback store
│   └── index.js                   # Express app entry point
│
├── client/
│   └── src/
│       ├── context/
│       │   ├── AuthContext.jsx    # Global user state + auth methods
│       │   ├── ToastContext.jsx   # Toast notification system
│       │   └── ProjectContext.jsx # Generation state
│       ├── components/
│       │   ├── Layout.jsx         # Sidebar with user profile + logout
│       │   ├── ProtectedRoute.jsx # Auth guard for private routes
│       │   ├── VideoPlayer.jsx    # 9:16 player + VideoCard grid
│       │   └── ui.jsx             # Button, Card, Badge, Skeleton…
│       ├── hooks/
│       │   └── useVideos.js       # Debounced search, filter, pagination
│       ├── pages/
│       │   ├── Login.jsx          # Login + Signup (same file)
│       │   ├── Dashboard.jsx      # Video grid + search + trending
│       │   ├── TextToShort.jsx    # Full AI generation flow
│       │   ├── ImageToShort.jsx   # Image upload + animate
│       │   └── ProjectView.jsx    # Tabbed detail: script/scenes/voice/meta
│       ├── utils/
│       │   └── api.js             # Axios instance + authApi + videosApi
│       └── App.jsx                # Router with auth-protected routes
│
├── .env.example
└── README.md
```

---

## 📡 API Reference

### Auth

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | — | Create account |
| POST | `/api/auth/login` | — | Login, sets cookie |
| POST | `/api/auth/logout` | — | Clear cookie |
| GET | `/api/auth/me` | ✅ | Get current user |
| PATCH | `/api/auth/me` | ✅ | Update name/avatar |

### Videos

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/videos` | ✅ | List with search/sort/date/page |
| GET | `/api/videos/stats` | ✅ | Total, avg viral score |
| GET | `/api/videos/:id` | ✅ | Single video |
| POST | `/api/videos` | ✅ | Save video |
| PATCH | `/api/videos/:id` | ✅ | Update script/status |
| DELETE | `/api/videos/:id` | ✅ | Delete video |

### Generation

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/generate-hook` | optional | Generate 3 viral hooks |
| POST | `/api/generate-script` | optional | Full script + scenes |
| POST | `/api/generate-images` | optional | DALL-E scene images |
| POST | `/api/generate-voice` | optional | ElevenLabs TTS |
| POST | `/api/generate-full` | optional | **Full SSE pipeline** |
| POST | `/api/image-to-short` | optional | Image upload pipeline |
| POST | `/api/viral-metadata` | optional | Titles/hashtags/desc |
| GET | `/api/voices` | — | Available TTS voices |

---

## 🔑 API Keys Guide

| Key | Required | Free Tier | Link |
|---|---|---|---|
| `OPENAI_API_KEY` | ✅ Yes | $5 credit | [platform.openai.com](https://platform.openai.com) |
| `JWT_SECRET` | ✅ Yes | — | Any random string |
| `MONGODB_URI` | ⚡ Recommended | 512MB free | [cloud.mongodb.com](https://cloud.mongodb.com) |
| `ELEVENLABS_API_KEY` | 🎙 For voice | 10k chars/mo | [elevenlabs.io](https://elevenlabs.io) |
| `REPLICATE_API_TOKEN` | 🎥 For video | Pay per use | [replicate.com](https://replicate.com) |
| `CLOUDINARY_*` | ☁️ For storage | 25GB free | [cloudinary.com](https://cloudinary.com) |
| `STABILITY_API_KEY` | 🖼 Alt images | 25 free/day | [stability.ai](https://stability.ai) |

---

## 🌐 Deployment

### Frontend → Vercel

```bash
cd client
vercel --prod
```

Set in Vercel dashboard: `VITE_API_URL=https://your-api.railway.app`

Update `client/src/utils/api.js` baseURL:
```js
baseURL: import.meta.env.VITE_API_URL || '/api'
```

### Backend → Railway

1. Connect your GitHub repo to [railway.app](https://railway.app)
2. Set root directory to `/server`
3. Add all environment variables
4. Railway auto-detects Node.js and starts with `npm start`

Set `CLIENT_URL=https://your-app.vercel.app` on Railway.

### Backend → Render

1. New Web Service → connect repo
2. Root directory: `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables

---

## 🛡️ Security Checklist

- [x] Passwords hashed with bcrypt (12 rounds)
- [x] JWT stored in HTTP-only cookies (XSS safe)
- [x] `sameSite: 'none'` in production with HTTPS
- [x] Joi input validation on all endpoints
- [x] Rate limiting (100 req/15min API, 20 req/15min auth)
- [x] CORS restricted to `CLIENT_URL`
- [x] User can only access their own videos (userId filter)
- [x] `select: false` on password field
- [ ] Add email verification (optional)
- [ ] Add Google OAuth (optional)

---

## 📄 License

MIT
