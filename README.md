# Keyra

**One key. Every API. Zero setup.**

Python Node.js Express React License

🎯 Instant Access to Every API You Need — In One Place
Live Demo • Report Bug • Request Feature

## 📋 Table of Contents
- [About The Project](#-about-the-project)
- [Features](#-features)
- [Built With](#️-built-with)
- [Installation](#-installation)
- [Usage](#-usage)
- [API Categories](#-api-categories)
- [Project Structure](#-project-structure)
- [Roadmap — The Story So Far](#-roadmap--the-story-so-far)
- [Contributing](#-contributing)
- [Contact](#-contact)

## 🎯 About The Project

Keyra is a developer platform that gives you instant access to API keys across categories like Weather, Crypto, AI, and Geolocation — no digging through documentation, no comparing rate limits across ten tabs, no terminal setup required.

Register, generate a key, and start building — that's the whole flow.

**Key Platform Capabilities:**
- 🔑 **Instant Key Generation** — Free and paid tiers, one click from the dashboard
- 🌦️ **Weather Data** — Real-time forecasts and conditions
- 💰 **Crypto & Currency** — Live market data and exchange rates
- 🤖 **AI Text Tools** — Summarization and sentiment analysis
- 🌍 **Geolocation** — IP-based geolocation and city metadata
- 📊 **Usage Tracking** — Per-key, per-API call monitoring

The platform handles authentication, quota enforcement, and request routing so developers can focus on building instead of managing API infrastructure.
<img width="1893" height="867" alt="image" src="https://github.com/user-attachments/assets/41d96955-2508-41d0-9f8e-720f12d6e433" />


## ✨ Features

- ⚡ **Unified Gateway** — One consistent request format regardless of the underlying API provider
- 🔐 **Multi-mode Auth** — Email/password, Google OAuth, and GitHub-linked signup for verified accounts
- 📈 **Live Usage Dashboard** — Track calls, quota remaining, and key status in real time
- 🎚️ **Tiered Quotas** — Free tier (1,000 calls/key) and Paid tier (50,000 calls/key)
- 🔄 **Key Management** — Generate, name, and revoke keys directly from your profile
- 🚨 **Quota Alerts** — Clear error responses when a key nears or hits its limit
- 🎨 **Clean, Minimal UI** — Built for developers who want to get in, get a key, and get building

## 🛠️ Built With

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS

**Backend**
- Node.js
- Express
- JSON Web Tokens (JWT) — session auth
- bcrypt — password hashing

**Data Layer**
- Custom lightweight data store (`db.js`)

## 💻 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm

### Setup Instructions

**Clone the repository**
```bash
git clone https://github.com/arghadeepnandi/Keyra.git
cd Keyra
```

**Install dependencies**
```bash
npm install
```

**Configure environment variables**

Create a `.env` file in the project root (never commit this file):
```
JWT_SECRET=your_long_random_secret_here
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_strong_admin_password
```

**Run the development server**
```bash
npm run dev
```

**Build for production**
```bash
npm run build
```

## 📖 Usage

### Using the Platform
1. Visit the app and **Register** (email/password, Google, or GitHub-linked signup)
2. Land on your **Dashboard** — browse API categories
3. Click **Generate Key** on the category you need
4. Copy your key and start making requests
5. Monitor usage from your **Profile**

### Example Request
```bash
curl -H "X-Omni-API-Key: your_key_here" https://your-deployed-url/api/v1/proxy/weather
```

### Example Response
```json
{
  "success": true,
  "message": "API Key successfully authenticated & active",
  "keyTier": "free",
  "usageCount": 42
}
```

## 🌐 API Categories

| Category | Endpoint | Status |
|---|---|---|
| 🌦️ Weather | `/api/v1/proxy/weather` | ✅ Live |
| 💰 Crypto | `/api/v1/proxy/finance/crypto` | ✅ Live |
| 💱 Currency | `/api/v1/proxy/finance/currency` | ✅ Live |
| 🤖 AI Summarizer & Sentiment | `/api/v1/proxy/ai/summarize` | ✅ Live |
| 🌍 IP Geolocation & City Metadata | `/api/v1/proxy/travel/geolocation` | ✅ Live |
| 🛒 E-commerce Products | `/api/v1/proxy/ecommerce/products` | ✅ Live |
| 🎬 Entertainment / Movies | `/api/v1/proxy/entertainment/movies` | ✅ Live |
| 📱 QR Code Utilities | `/api/v1/proxy/utilities/qrcode` | ✅ Live |

More categories are added regularly — request one via [Feature Request](#).

## 📁 Project Structure

```
Keyra/
│
├── src/                    # Frontend source (React + TypeScript)
├── public/                 # Static assets
├── data/                   # Local data storage
│
├── server.js                # Express backend & API gateway routes
├── db.js                    # Data access layer
├── vite.config.ts            # Vite configuration
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 🗺️ Roadmap — The Story So Far

### Chapter 1: The Spark (2023)
It started with a simple frustration — too many tabs open, too many docs to read, just to get one API key working. That frustration became the first idea: what if getting an API key was as easy as visiting one website?

### Chapter 2: The First Build (Now)
Keyra exists. Auth works, keys generate, the gateway routes requests across multiple categories. It's early, it's raw, but it's real — a working platform, not just an idea anymore.

- [x] Core auth (email/password, GitHub-linked signup)
- [x] API key generation with free/paid tiers
- [x] Unified proxy gateway across 8 live categories
- [ ] Google OAuth login
- [ ] Usage dashboard polish

### Chapter 3: Growing the Catalog (Next)
Weather, crypto, AI text summarization, geolocation, e-commerce, entertainment, QR utilities — the catalog is already wide. This chapter is about scaling it further, category by category, without breaking what already works.

- [x] Weather forecast API
- [x] Crypto market data API
- [x] AI text summarizer & sentiment API
- [x] IP geolocation & city metadata API
- [x] E-commerce product data API
- [x] Entertainment/movies API
- [x] QR code utility API
- [ ] Smarter quota handling per tier
- [ ] Auto-failover between providers when one hits a limit

### Chapter 4: Becoming Dependable (Later)
A platform people actually rely on needs more than features — it needs trust, uptime, and documentation that doesn't leave developers guessing.

- [ ] Public API documentation site
- [ ] Team / organization accounts
- [ ] Production-grade security hardening & monitoring

### Chapter 5: What Comes After
Not written yet — this chapter depends on who's using Keyra by then, and what they tell us is still missing.

## 🤝 Contributing

Contributions make the open-source community an amazing place to learn and create. Any contributions you make are greatly appreciated.

**How to Contribute:**
1. Fork the project
2. Create your feature branch
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. Commit your changes
   ```bash
   git commit -m "Add some AmazingFeature"
   ```
4. Push to the branch
   ```bash
   git push origin feature/AmazingFeature
   ```
5. Open a Pull Request

**Ideas for Contribution:**
- 🎨 Improve UI/UX design
- 📊 Add usage analytics and dashboards
- 🔄 Add new API category integrations
- 🧪 Add unit tests and integration tests
- 📝 Improve documentation
- 📱 Mobile-responsive design polish

## 📞 Contact

**Arghadeep Nandi**

Project Link: [https://github.com/arghadeepnandi/Keyra](https://github.com/arghadeepnandi/Keyra)

## 📜 License

TBD — add a license before making this repository public.

---

⭐ **Don't forget to star this repo if you found it helpful!** ⭐

Made with 🔑 by Arghadeep Nandi
