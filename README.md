# Kamendra's Songs — Music Website + Admin Panel

A full-featured music streaming website for **Kamendra's Songs** with a complete,
secure **Admin Dashboard** to manage songs, artists, categories, covers, MP3
audio files, playlists, favorites and site settings — all from the browser,
with **no code editing required**.

- **Public site**: dark premium theme, sticky music player, search, favorites,
  recently-played, keyboard shortcuts.
- **Admin panel**: `/admin` — login protected, CRUD for everything, bulk CSV
  import, bulk MP3 upload, analytics charts, site settings.

---

## ✨ Features

### Public Website
- Working HTML5 music player (play/pause/next/prev/seek/volume/mute/shuffle/repeat)
- Sticky bottom player + full-screen player
- Search songs by title, artist, album or category
- Favorites (♥) and Recently Played — saved in `localStorage` and synced to the API
- Play counts tracked automatically (drives Analytics)
- Fully responsive from mobile to desktop

### Admin Panel (`/admin`)
- **Secure login** (JWT stored in localStorage, protected routes)
- **Dashboard** — totals (songs/artists/categories/favorites/plays),
  recently-added songs, Recharts charts
- **Songs** — table with cover, search, pagination, sorting, view/edit/delete
- **Add / Edit Song** — cover image upload, MP3 upload, tags, featured/trending,
  validation with error messages
- **Artists** — card grid, add/edit/delete, image, bio, category
- **Categories** — presets + custom categories, add/edit/delete
- **Bulk Import** — CSV import (title, artist, category, language, cover, audio)
  with an import report
- **Bulk MP3 Upload** — select many MP3s, upload once, auto-create song entries
  with suggested titles
- **Favorites** — most favorited songs, favorite counts, trending songs
- **Analytics** — most played, top artists/categories, recent plays timeline,
  favorites statistics (bar / pie / line charts with Recharts)
- **Settings** — site name, logo, theme color, hero text, footer text, contact
  info and social links (applied live to the public site)

---

## 🧰 Tech Stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | React 18, Vite 5, Tailwind CSS, React Router, Axios, React Hook Form, React Hot Toast, Recharts, Lucide React |
| Backend  | Node.js, Express, MongoDB (Mongoose), Multer, JWT, music-metadata |
| Storage  | MongoDB preferred · **built-in JSON file storage** as automatic fallback |

---

## 📁 Project Structure

```
musicsWebsite/
├── client/                          # (this repo root is the frontend)
│   └── src/
│       ├── pages/  → components at src/
│       ├── admin/
│       │   ├── AdminLayout.jsx      # sidebar layout
│       │   ├── components/          # shared admin UI
│       │   └── pages/               # Dashboard, Songs, Artists, ...
│       ├── services/songService.js  # API client
│       ├── context/AuthContext.jsx  # admin auth state
│       ├── hooks/                   # usePlayer, useSongs, useSiteSettings
│       └── data/songs.js            # static fallback library (200 songs)
│
└── server/
    ├── server.js                    # Express entry point
    ├── config/db.js                 # MongoDB connection (with JSON fallback)
    ├── models/                      # Song, Artist, Category, User, Favorite, Setting
    ├── controllers/                 # business logic for each resource
    ├── routes/                      # REST API routes
    ├── middleware/                  # auth (JWT), multer uploads, error handler
    ├── storage/jsonStore.js         # JSON file storage fallback
    ├── seed/                        # seeds 200 songs + defaults on first run
    └── uploads/
        ├── audio/                   # uploaded MP3s
        └── covers/                  # uploaded cover images
```

---

## 🚀 Getting Started (Development)

### Prerequisites
- Node.js 18+ (tested with 22)
- MongoDB (optional — see below)

### 1. Start the backend

```bash
cd server
npm install
npm run dev        # starts API on http://localhost:5000
```

On first run the server automatically seeds **200 songs**, 4 artists,
6 categories and the admin user.

### 2. Start the frontend

```bash
# from the project root
npm install
npm run dev        # starts Vite on http://localhost:5173
```

Vite proxies `/api` and `/uploads` to `http://localhost:5000` automatically.

### 3. Open the app

- **Public website**: http://localhost:5173
- **Admin panel**: http://localhost:5173/admin

---

## 🔐 Admin Login

| Field    | Value      |
| -------- | ---------- |
| URL      | `http://localhost:5173/admin` |
| Username | `admin`    |
| Password | `admin123` |

---

## 🗄️ MongoDB Connection

The API works **out of the box with zero configuration** using a built-in JSON
file store (`server/data/db.json`). To use MongoDB instead:

### Option A — Local MongoDB

1. Install and start MongoDB on your machine (default port `27017`).
2. Create the connection string and place it in `server/.env`:

```bash
# server/.env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/kamendra_songs
JWT_SECRET=change-me-to-a-long-random-string
```

3. Restart the server. On startup it connects to MongoDB, seeds the data and
   switches storage automatically. Logs confirm which storage is active:

```
[db] MongoDB connected: 127.0.0.1:27017/kamendra_songs
[server] Storage: MongoDB
```

### Option B — MongoDB Atlas (free cloud)

1. Create a cluster at https://www.mongodb.com/atlas.
2. Copy the connection string (format `mongodb+srv://user:pass@cluster.mongodb.net/kamendra_songs`).
3. Add your IP to the network access allowlist.
4. Put the string in `server/.env` as `MONGO_URI` and restart.

> If MongoDB is unreachable at startup, the server automatically falls back to
> the JSON file store so the site keeps working.

---

## 📡 API Reference

```
# Auth
POST   /api/auth/login              # admin login → { token }
GET    /api/auth/me                 # current user (auth)

# Songs
GET    /api/songs                   # list (search/artist/category/sort/page/limit)
GET    /api/songs/:id               # single song
POST   /api/songs                   # create song (auth)
PUT    /api/songs/:id               # update song (auth)
DELETE /api/songs/:id               # delete song (auth)
POST   /api/songs/:id/play          # increment play count
POST   /api/songs/bulk              # bulk create songs (auth)

# Artists
GET    /api/artists
POST   /api/artists                 # (auth)
PUT    /api/artists/:id             # (auth)
DELETE /api/artists/:id             # (auth)

# Categories
GET    /api/categories
POST   /api/categories              # (auth)
PUT    /api/categories/:id          # (auth)
DELETE /api/categories/:id          # (auth)

# Favorites
GET    /api/favorites               # favorite counts
GET    /api/favorites/stats         # top favorites + trending (auth)
POST   /api/favorites               # { songId, add: true|false }

# Analytics
GET    /api/analytics/stats         # dashboard + analytics data (auth)

# Settings
GET    /api/settings
PUT    /api/settings                # save site settings (auth)

# Uploads (auth)
POST   /api/uploads/cover           # image (jpg/jpeg/png/webp, max 5 MB)
POST   /api/uploads/audio           # mp3 (max 50 MB)
POST   /api/uploads/audios          # multiple mp3s (max 50 files)
DELETE /api/uploads                 # remove an uploaded file

# Static files
GET    /uploads/audio/<file>        # served audio files
GET    /uploads/covers/<file>       # served cover images
```

---

## ☁️ Deployment

### Deploy the Backend (Node + Express)

1. **VPS / Render / Railway / Fly.io** — clone the repo, then:
   ```bash
   cd server
   npm install
   npm run seed            # optional: pre-seed data
   node server.js          # or use the platform's start command
   ```
2. Set environment variables in the platform dashboard:
   - `PORT` (Render/Railway set this automatically)
   - `MONGO_URI` → your MongoDB/Atlas connection string
   - `JWT_SECRET` → a long random string
3. The `server/uploads` folder is where files land — make sure the platform
   gives you a **persistent disk** mounted at `server/uploads` so uploads
   survive redeploys (Render disk, Railway volume, etc.).

### Deploy the Frontend (React + Vite)

1. Build the site:
   ```bash
   npm install
   npm run build          # outputs to /dist
   ```
2. Point the API at your backend by creating `.env.production`:
   ```bash
   VITE_API_URL=https://your-backend.example.com
   ```
   then rebuild. (Leave it empty only if the frontend and backend share one
   domain — see "Single-host deployment" below.)
3. Deploy `dist/` to **Netlify / Vercel / GitHub Pages / Cloudflare Pages**.
   - **SPA routing**: add a redirect rule so all routes fall back to `index.html`
     (Netlify: `_redirects` with `/* /index.html 200`; Vercel: `rewrites` in
     `vercel.json`).

### Single-host deployment (recommended)

Easiest way to run everything on one domain:

```bash
# server/.env
PORT=3000
MONGO_URI=...             # MongoDB or leave empty for JSON storage
```

Then add this to `server/server.js` (after the API routes):

```js
// Serve the built frontend from server/public (copy dist/ there)
const clientDist = path.join(__dirname, 'public');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
  res.sendFile(path.join(clientDist, 'index.html'));
});
```

Copy the frontend build into `server/public`, keep `VITE_API_URL` empty, and
your whole site + admin panel runs on one URL with no CORS issues.

---

## 📄 License

Demo project. Placeholder audio is not bundled — upload your own legally owned
MP3 files through the Admin Panel before publishing.