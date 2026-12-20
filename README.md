# SocialApp — Mini Social Post Application

A full-stack mini social media web application built for the **3W – Full Stack Internship Assignment (Task 1)**, inspired by the Social Page in the TaskPlanet app. Users can create accounts, publish text and/or image posts, browse a public community feed, and interact via likes and comments with instant UI updates.

---

## Live Deployment

- **Frontend (Vercel):** [social-platform-sable.vercel.app](https://social-platform-sable.vercel.app/)
- **Backend API (Render):** [social-platform-t1wc.onrender.com](https://social-platform-t1wc.onrender.com/)
- **Repository:** [github.com/theraghavbansal/social-platform](https://github.com/theraghavbansal/social-platform)

---

## Features

- **User Authentication:** Sign up with username, email, and password, or log in with email and password. Passwords are hashed with `bcryptjs` and sessions are secured with JWT (`7d` expiry).
- **Protected Client Routes:** Unauthenticated users are redirected to `/login`; authenticated users are routed directly to the public feed (`/`).
- **Flexible Post Creation:** Publish text-only (up to 2,000 characters), image-only, or combined text + image posts. Neither field is individually required—providing either text or an image is sufficient.
- **Image Upload & Preview:** Select an image (up to 5 MB) with instant client-side preview and removal before publishing. Images are uploaded in memory via `multer` and stored on **Cloudinary**.
- **Public Community Feed:** Displays posts from all users in reverse chronological order (`newest first`), showing the author's username, timestamp, post content, image, like count, and comment count.
- **Instant Likes & Comments:** Like/unlike posts and submit comments (up to 1,000 characters) with immediate UI state updates. Both the `user` ID and `username` of every user who liked or commented are persisted in MongoDB.
- **Paginated API:** `GET /api/posts` supports page-based pagination (`10` posts per page) and returns `currentPage`, `totalPages`, `totalPosts`, and `posts`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router DOM v7, Axios |
| **Styling** | Plain CSS (`index.css`, `App.css`) — *no TailwindCSS* |
| **Backend** | Node.js (ES Modules), Express v5 |
| **Database** | MongoDB with Mongoose (strictly **2 collections**: `users` and `posts`) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` |
| **Media Storage** | Cloudinary & Multer (memory storage, 5 MB file limit) |

---

## Database Schema (2 MongoDB Collections)

Following the project guidelines, the database uses only **two collections**:

### 1. `users` (`backend/models/User.js`)
- `username` (`String`, required, unique, trimmed, min 3 chars enforced on signup)
- `email` (`String`, required, unique, lowercase, trimmed)
- `password` (`String`, required, `select: false`, bcrypt hashed)
- `createdAt`, `updatedAt` (automatic Mongoose timestamps)

### 2. `posts` (`backend/models/Post.js`)
- `user` (`ObjectId` ref `User`, required)
- `text` (`String`, trimmed, max 2,000 chars)
- `image` (`String`, Cloudinary `secure_url`, default `""`)
- `likes` (`Array` of `{ user: ObjectId, username: String }`)
- `comments` (`Array` of `{ user: ObjectId, username: String, text: String (max 1,000 chars), createdAt: Date }`)
- `createdAt`, `updatedAt` (automatic Mongoose timestamps)
- *Schema validation hook ensures every post has at least `text` or `image`.*

---

## Project Structure

```text
social-platform/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js         # Cloudinary SDK configuration
│   │   └── db.js                 # MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.js     # Signup and login handlers
│   │   └── postController.js     # Post creation, paginated feed, likes, comments
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT Bearer verification middleware
│   │   └── uploadMiddleware.js   # Multer image validation (5 MB max, image/*)
│   ├── models/
│   │   ├── Post.js               # Post schema (posts collection)
│   │   └── User.js               # User schema (users collection)
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth routes
│   │   ├── postRoutes.js         # /api/posts routes
│   │   └── userRoutes.js         # /api/users routes
│   ├── .env.example              # Backend environment variables template
│   ├── index.js                  # Express app entry point
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── api/
    │   │   └── axios.js          # Axios instance with JWT Authorization interceptor
    │   ├── components/
    │   │   └── CreatePost.jsx    # Post composer with image preview
    │   ├── context/
    │   │   └── AuthContext.jsx   # Global auth state & localStorage persistence
    │   ├── pages/
    │   │   ├── Feed.jsx          # Public feed, likes, and inline comments
    │   │   ├── Login.jsx         # Login form
    │   │   └── Signup.jsx        # Registration form
    │   ├── App.css               # Feed & post card styles
    │   ├── App.jsx               # Route definitions & auth guards
    │   ├── index.css             # Global, auth, composer, and comment styles
    │   └── main.jsx              # React root entry point
    ├── .env.example              # Frontend environment variables template
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## API Reference

Base URL: `http://localhost:5000/api` (local) or `https://social-platform-t1wc.onrender.com/api` (production)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | No | API health check |
| `POST` | `/api/auth/signup` | No | Register a new account (`username`, `email`, `password`) |
| `POST` | `/api/auth/login` | No | Log in with `email` and `password`; returns JWT & user info |
| `GET` | `/api/users/profile` | Yes | Fetch the currently authenticated user's profile |
| `GET` | `/api/posts?page=1` | No | Fetch paginated public feed (`10` posts per page, newest first) |
| `POST` | `/api/posts` | Yes | Create a post (`multipart/form-data` with optional `text` and/or `image`) |
| `POST` | `/api/posts/:id/like` | Yes | Toggle like/unlike on a post; returns `likesCount` and `isLiked` |
| `POST` | `/api/posts/:id/comments` | Yes | Add a comment (`text`) to a post; returns `comment` and `commentsCount` |

Protected endpoints require the header:
```http
Authorization: Bearer <your_jwt_token>
```

---

## Getting Started (Local Setup)

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or local MongoDB instance)
- [Cloudinary](https://cloudinary.com/) account for image hosting

### 1. Clone the Repository
```bash
git clone https://github.com/theraghavbansal/social-platform.git
cd social-platform
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Copy `.env.example` to `.env` inside `backend/` (or create `.env` directly) with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend server:
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```
The API will run at `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal from the project root:
```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` inside `frontend/` (or create `.env` directly):
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
```

Other frontend scripts:
```bash
npm run build     # Create production build in frontend/dist
npm run lint      # Run ESLint
npm run preview   # Preview production build locally
```

---

## Deployment Guide

### Backend on Render
1. Create a new **Web Service** on [Render](https://render.com/) connected to this repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add all environment variables from `backend/.env` (`MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).

### Frontend on Vercel / Netlify
1. Import the repository into [Vercel](https://vercel.com/) or [Netlify](https://www.netlify.com/).
2. Set **Root Directory** to `frontend`.
3. Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Add the environment variable:
   - `VITE_API_URL=https://social-platform-t1wc.onrender.com/api`
5. Ensure SPA fallback routing is configured so `/login` and `/signup` resolve to `index.html` on direct page reloads.

---

## Assignment Checklist (3W – Task 1)

- [x] Account creation (Signup & Login with email and password) stored in MongoDB
- [x] Create post with text, image, or both (neither field individually mandatory)
- [x] Public feed displaying username, post content, likes count, and comments count
- [x] Like & comment support with usernames persisted and instant UI updates
- [x] Built with React.js, Node.js + Express, MongoDB, and plain CSS (no TailwindCSS)
- [x] Strictly 2 MongoDB collections (`users` and `posts`)
- [x] Separate `frontend/` and `backend/` folders in repository
