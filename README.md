# Social Library Platform

Web Tabanlı Sosyal Kütüphane Platformu - University Course Project

A social platform where users can:
- Register, login, and manage their profile
- Create personal movie & book libraries ("watched / to watch / read / to read")
- Rate and review content
- See a social feed (activity timeline of followed users: ratings & reviews)
- Search & explore content
- See content detail pages
- See user profiles, follow/unfollow, and view their libraries

## Tech Stack

### Backend
- Node.js + TypeScript + Express
- PostgreSQL + Prisma ORM
- JWT Authentication
- RESTful API

### Frontend
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- React Context API (Auth)

## Project Structure

```
social-library-platform/
├── backend/          # Express API server
│   ├── src/
│   │   ├── routes/  # API routes
│   │   ├── middleware/
│   │   └── lib/
│   └── prisma/      # Database schema
└── frontend/        # Next.js app
    ├── app/         # App Router pages
    ├── src/
    │   ├── components/
    │   ├── context/
    │   └── lib/
```

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL
- npm

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/social_library_db?schema=public"
PORT=3001
JWT_SECRET="your-secret-key-here"
```

4. Run Prisma migrations:
```bash
npx prisma migrate dev
```

5. Start the backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Library
- `GET /api/library` - Get user's library items
- `POST /api/library` - Add/update library item
- `DELETE /api/library/:id` - Remove library item

### Ratings & Reviews
- `POST /api/ratings` - Create/update rating
- `DELETE /api/ratings/:id` - Delete rating
- `POST /api/reviews` - Create/update review
- `DELETE /api/reviews/:id` - Delete review

### Feed
- `GET /api/feed` - Get social feed (activities from user and followed users)

### Contents
- `GET /api/contents/:id` - Get content details
- `GET /api/contents/search` - Search contents
- `POST /api/contents` - Create content (manual)

### Follow
- `POST /api/follow/:userId` - Follow a user
- `DELETE /api/follow/:userId` - Unfollow a user
- `GET /api/follow/followers/:userId` - Get user's followers
- `GET /api/follow/following/:userId` - Get users being followed

## Features

- ✅ User authentication (JWT)
- ✅ Personal library management
- ✅ Ratings and reviews
- ✅ Social feed
- ✅ Content search
- ✅ Follow/Unfollow system
- ✅ Activity timeline

## License

This project is for educational purposes.
