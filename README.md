# Velvets 🎵📚

A full-stack, mood-based music and book discovery app built with the MERN stack. Pick how you feel, and Velvets serves songs and books that match.

**Live demo:** https://velvets-ten.vercel.app

<!-- ADD SCREENSHOTS HERE (2-3 images: mood select, playlist/player, library). Example:
![Mood select](./screenshots/mood-select.png)
-->

---

## Features

### Music
- 6 mood-based playlists: Happy, Sad, Cherished, Broken, Focused, Motivation
- Full-song playback through YouTube
- Mixed Bollywood and Hollywood catalog
- Like and save songs, and create custom playlists
- Personalized picks based on your likes and saves

### Books
- 4 categories: Self-Help, Sci-Fi, Thriller, Bestsellers
- 60+ hand-curated books with ratings
- Goodreads links for deeper reading
- Like and save books, with recommendations based on your activity

### Accounts
- Sign up and log in with JWT authentication
- Passwords hashed with bcrypt (bcryptjs)
- Saved libraries, likes and playlists stored per user

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, React Router, Axios, React Toastify, CSS3 |
| Backend | Node.js, Express.js |
| Database | MongoDB (MongoDB Atlas) |
| Auth | JSON Web Tokens, bcryptjs |
| External API | YouTube Search API |
| Deployment | Vercel |

---

## Project Structure

```
velvets/
├── frontend/                # React application
│   └── src/
│       ├── pages/           # MoodSelect, Playlist, Library, BookSelect, BookPlaylist
│       ├── components/      # SongCard, BookCard, PlayerModal, Navbar
│       └── context/         # Authentication context
└── backend/                 # Express server
    ├── routes/              # Auth, Songs, Books, Playlists
    ├── models/              # User, Book schemas
    └── middleware/          # JWT authentication
```

---

## How It Works

- **Mood to content:** the mood you choose maps to a curated playlist (songs) or category (books).
- **Recommendations:** likes and saves are stored on your user profile and used to personalize the picks you see.
- **Auth flow:** on login the server issues a JWT; a middleware verifies it on protected routes, and an auth context on the frontend keeps the session.
- **Playback:** songs are matched to YouTube videos and played in an in-app player modal.

<!-- OPTIONAL BUT STRONG: add 2-3 bullets under "Design Decisions" about real choices you made
(for example, how recommendations are scored, or how you handled a YouTube API limit). -->

---

## Getting Started

### Prerequisites
- Node.js v14 or later
- A MongoDB Atlas account (or a local MongoDB instance)
- A YouTube Data API key

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/velvets.git
cd velvets

# 2. Backend
cd backend
npm install
```

Create `backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
YOUTUBE_API_KEY=your_youtube_api_key
```

```bash
npm run dev
```

```bash
# 3. Frontend (in a new terminal)
cd frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000`. Check your backend port and make sure the frontend's API base URL points to it.

---

## Roadmap

- [ ] Smarter recommendation scoring
- [ ] Collaborative playlists and social sharing
- [ ] Android app

---

## Author

**Ayushi Dhiman**
[LinkedIn](https://linkedin.com/in/<your-handle>) · [GitHub](https://github.com/<your-username>)

---

## License

Released under the MIT License.

---

**Built with 💛 by Ayushi**
