import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import { prisma } from './lib/prisma';
import authRouter from './routes/auth';
import libraryRouter from './routes/library';
import ratingsRouter from './routes/ratings';
import reviewsRouter from './routes/reviews';
import feedRouter from './routes/feed';
import contentsRouter from './routes/contents';
import followRouter from './routes/follow';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Auth routes
app.use('/api/auth', authRouter);

// Library routes (protected by auth middleware inside router)
app.use('/api/library', libraryRouter);

// Ratings routes (protected by auth middleware inside router)
app.use('/api/ratings', ratingsRouter);

// Reviews routes (protected by auth middleware inside router)
app.use('/api/reviews', reviewsRouter);

// Feed routes (protected by auth middleware inside router)
app.use('/api/feed', feedRouter);

// Contents routes (GET public, POST protected)
app.use('/api/contents', contentsRouter);

// Follow routes (protected by auth middleware inside router)
app.use('/api/follow', followRouter);

// Get all users endpoint
app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        avatarUrl: true,
        bio: true,
        createdAt: true,
        updatedAt: true,
        // Exclude passwordHash from response
      },
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 Health check available at http://localhost:${PORT}/api/health`);
  console.log(`🔐 Auth endpoints available at http://localhost:${PORT}/api/auth`);
  console.log(`📚 Library endpoints available at http://localhost:${PORT}/api/library`);
  console.log(`⭐ Ratings endpoints available at http://localhost:${PORT}/api/ratings`);
  console.log(`💬 Reviews endpoints available at http://localhost:${PORT}/api/reviews`);
  console.log(`📰 Feed endpoint available at http://localhost:${PORT}/api/feed`);
  console.log(`🎬 Contents endpoints available at http://localhost:${PORT}/api/contents`);
  console.log(`👤 Follow endpoints available at http://localhost:${PORT}/api/follow`);
  console.log(`👥 Users endpoint available at http://localhost:${PORT}/api/users`);
});

