import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/feed - Get social feed activities
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Parse pagination parameters
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit as string) || 15));
    const skip = (page - 1) * limit;

    // Get list of followed user IDs
    const follows = await prisma.follow.findMany({
      where: {
        followerId: userId,
      },
      select: {
        followingId: true,
      },
    });

    const followedUserIds = follows.map((follow) => follow.followingId);

    // Include current user's activities + followed users' activities
    const userIds = [userId, ...followedUserIds];

    // Fetch activities with related data
    const activities = await prisma.activity.findMany({
      where: {
        userId: {
          in: userIds,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
          },
        },
        content: {
          select: {
            id: true,
            type: true,
            title: true,
            posterUrl: true,
            year: true,
            overview: true,
          },
        },
      },
    });

    // Get rating and review IDs
    const ratingIds = activities
      .filter((a) => a.ratingId)
      .map((a) => a.ratingId as string);
    const reviewIds = activities
      .filter((a) => a.reviewId)
      .map((a) => a.reviewId as string);

    // Fetch ratings and reviews
    const ratings = ratingIds.length > 0
      ? await prisma.rating.findMany({
          where: { id: { in: ratingIds } },
          select: { id: true, score: true },
        })
      : [];
    const reviews = reviewIds.length > 0
      ? await prisma.review.findMany({
          where: { id: { in: reviewIds } },
          select: { id: true, body: true },
        })
      : [];

    // Create maps for quick lookup
    const ratingMap = new Map(ratings.map((r) => [r.id, r]));
    const reviewMap = new Map(reviews.map((r) => [r.id, r]));

    // Transform activities to frontend-friendly format
    const feedItems = activities.map((activity) => {
      const item: any = {
        id: activity.id,
        type: activity.type,
        createdAt: activity.createdAt,
        user: activity.user,
        content: activity.content,
        rating: null,
        review: null,
      };

      if (activity.ratingId) {
        item.rating = ratingMap.get(activity.ratingId) || null;
      }

      if (activity.reviewId) {
        item.review = reviewMap.get(activity.reviewId) || null;
      }

      return item;
    });

    res.json(feedItems);
  } catch (error) {
    console.error('Error fetching feed:', error);
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

export default router;
