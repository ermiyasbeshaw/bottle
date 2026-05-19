# 🍾 Bottle — Social Discovery Telegram Mini App

A modern social discovery and dating platform built as a Telegram Mini App, optimized for Ethiopia and African markets.

---

## ✨ Features

- **Telegram-native** — runs entirely inside Telegram as a Mini App
- **Swipe-based discovery** — Tinder/TikTok-inspired card swiping
- **Mutual matching** — like system with instant match detection
- **In-app chat** — message your matches without leaving Telegram
- **Profile onboarding** — bio, age, gender, interests, location
- **Premium dark theme** — beautiful UI optimized for mobile
- **Low-bandwidth friendly** — lightweight, fast on slow connections
- **Ethiopia-first** — Ethiopian cities, local context

---

## 🏗️ Architecture

```
bottle/
├── app/                    # Next.js 15 App Router (frontend)
│   ├── api/
│   │   ├── webhook/        # Telegram webhook relay
│   │   └── health/         # Health check
│   ├── layout.tsx          # Root layout (loads Telegram SDK)
│   └── page.tsx            # Entry point
├── components/
│   ├── App.tsx             # Client-side router
│   ├── layout/
│   │   └── BottomNav.tsx   # Navigation bar
│   ├── screens/
│   │   ├── SplashScreen.tsx
│   │   ├── OnboardingScreen.tsx
│   │   ├── DiscoverScreen.tsx
│   │   ├── MatchesScreen.tsx
│   │   ├── ChatScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── discover/
│   │   ├── SwipeCard.tsx   # Draggable swipe card
│   │   └── MatchModal.tsx  # Match celebration modal
│   └── ui/
│       ├── Button.tsx
│       ├── Avatar.tsx
│       └── LoadingScreen.tsx
├── hooks/
│   └── useTelegram.ts      # Telegram WebApp SDK hook
├── lib/
│   ├── api.ts              # Axios API client
│   └── utils.ts            # Helpers, mock data
├── store/
│   └── useAppStore.ts      # Zustand global state
├── types/
│   └── index.ts            # TypeScript types
├── backend/                # Python FastAPI backend
│   ├── main.py             # API routes
│   ├── models.py           # SQLAlchemy models
│   ├── schemas.py          # Pydantic schemas
│   ├── auth.py             # JWT + Telegram auth
│   ├── database.py         # Async SQLite setup
│   ├── config.py           # Settings
│   └── requirements.txt
└── bot/                    # Telegram bot
    ├── main.py             # Bot handlers
    └── requirements.txt
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- A Telegram Bot Token (from [@BotFather](https://t.me/BotFather))
- ngrok (for local development)

---

### 1. Clone the repository

```bash
git clone https://github.com/ermiyasbeshaw/bottle.git
cd bottle
```

---

### 2. Frontend Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local with your values
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Run the frontend:**
```bash
npm run dev
# Opens at http://localhost:3000
```

---

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env with your values:
# TELEGRAM_BOT_TOKEN=your-token-here
# JWT_SECRET=your-random-secret-here
```

**Run the backend:**
```bash
uvicorn main:app --reload --port 8000
# API docs at http://localhost:8000/docs
```

---

### 4. Bot Setup

```bash
cd bot

# Install dependencies (can reuse backend venv)
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env:
# TELEGRAM_BOT_TOKEN=your-token-here
# APP_URL=https://your-ngrok-url.ngrok.io
```

**Run the bot:**
```bash
python main.py
# Bot starts in polling mode for development
```

---

### 5. Connect with ngrok (for Telegram Mini App)

Telegram Mini Apps require HTTPS. Use ngrok to expose your local frontend:

```bash
# Install ngrok: https://ngrok.com/download

# Expose frontend (port 3000)
ngrok http 3000
# Copy the https URL, e.g.: https://abc123.ngrok.io
```

**Configure the Mini App in BotFather:**
1. Open Telegram → [@BotFather](https://t.me/BotFather)
2. Send `/newapp` (or `/editapp` for existing)
3. Select your bot
4. Set the Web App URL to your ngrok URL: `https://abc123.ngrok.io`
5. Update `APP_URL` in `bot/.env` to the same ngrok URL
6. Restart the bot

**Test it:**
- Open your bot in Telegram
- Tap the "Open Bottle" button
- The Mini App should load!

---

## 🌍 Deployment

### Frontend → Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# NEXT_PUBLIC_API_URL = https://your-backend.railway.app
# BACKEND_URL = https://your-backend.railway.app
# WEBHOOK_SECRET = your-webhook-secret
```

### Backend → Railway

1. Go to [railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Select the `backend/` folder
4. Add environment variables:
   - `TELEGRAM_BOT_TOKEN`
   - `JWT_SECRET` (generate: `openssl rand -hex 32`)
   - `CORS_ORIGINS` = your Vercel URL
   - `WEBHOOK_SECRET`
   - `APP_URL` = your Vercel URL
5. Railway auto-detects the `Procfile` and deploys

### Bot → Railway (separate service)

1. New service in same Railway project
2. Point to `bot/` folder
3. Start command: `python main.py`
4. Add env vars: `TELEGRAM_BOT_TOKEN`, `APP_URL`

### After deployment:

1. Update `APP_URL` in bot to your Vercel URL
2. Update `CORS_ORIGINS` in backend to your Vercel URL
3. In BotFather, update the Mini App URL to your Vercel URL
4. Restart the bot

---

## 🔧 Environment Variables

### Frontend (`.env.local`)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000` |
| `BACKEND_URL` | Backend URL (server-side) | `http://localhost:8000` |
| `WEBHOOK_SECRET` | Shared webhook secret | `random-string` |

### Backend (`.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `TELEGRAM_BOT_TOKEN` | From @BotFather | `123456:ABC...` |
| `JWT_SECRET` | JWT signing secret | `openssl rand -hex 32` |
| `DATABASE_URL` | SQLite URL | `sqlite+aiosqlite:///./bottle.db` |
| `CORS_ORIGINS` | Allowed origins | `http://localhost:3000` |
| `WEBHOOK_SECRET` | Shared webhook secret | `random-string` |
| `APP_URL` | Frontend URL | `https://bottle.vercel.app` |

---

## 🐛 Troubleshooting

### "Bot not initialized" error
→ Make sure `TELEGRAM_BOT_TOKEN` is set in your `.env` files

### Mini App shows blank screen
→ Check browser console for errors. Make sure the Telegram SDK script loads.
→ Verify the Mini App URL in BotFather matches your running server.

### CORS errors
→ Add your frontend URL to `CORS_ORIGINS` in backend `.env`

### "Invalid Telegram authentication data"
→ In development, the backend accepts `mock_` prefixed initData automatically
→ In production, ensure `TELEGRAM_BOT_TOKEN` matches the bot that opened the Mini App

### ngrok URL keeps changing
→ Use a free ngrok account to get a stable URL, or use a paid plan for a fixed domain

### Build fails with TypeScript errors
→ Run `npm run build` and check the error output
→ Make sure all imports use `@/` path aliases

### Python backend won't start
→ Make sure you activated the virtual environment: `venv\Scripts\activate` (Windows)
→ Check Python version: `python --version` (needs 3.11+)

---

## 📱 Development Tips

- The app works in **dev mode without a backend** — it uses mock data automatically
- Open `http://localhost:3000` in a browser to test the UI
- For full Telegram integration, you need ngrok + BotFather setup
- The swipe cards work with mouse drag on desktop for testing

---

## 🔐 Security Notes

- JWT tokens expire after 7 days (configurable)
- Telegram initData is verified with HMAC-SHA256
- Rate limiting is applied to auth and swipe endpoints
- Never commit `.env` files — they're in `.gitignore`
- Generate a strong `JWT_SECRET`: `openssl rand -hex 32`

---

## 📄 License

MIT — built with ❤️ for Ethiopia and Africa
