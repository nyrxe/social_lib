import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken } from '../middleware/auth';
import { ActivityType } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// POST /api/ratings - Create or update rating
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { contentId, score } = req.body;

    // Validate required fields
    if (!contentId || score === undefined) {
      return res.status(400).json({ error: 'contentId and score are required' });
    }

    // Validate score range
    if (typeof score !== 'number' || score < 1 || score > 10) {
      return res.status(400).json({ error: 'Score must be a number between 1 and 10' });
    }

    // Check if content exists
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if rating already exists
    const existingRating = await prisma.rating.findFirst({
      where: {
        userId,
        contentId,
      },
    });

    let rating;

    if (existingRating) {
      // Update existing rating
      rating = await prisma.rating.update({
        where: { id: existingRating.id },
        data: {
          score,
          updatedAt: new Date(),
        },
        include: {
          content: {
            select: {
              id: true,
              type: true,
              title: true,
              year: true,
              posterUrl: true,
              overview: true,
              externalId: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });
    } else {
      // Create new rating
      rating = await prisma.rating.create({
        data: {
          userId,
          contentId,
          score,
        },
        include: {
          content: {
            select: {
              id: true,
              type: true,
              title: true,
              year: true,
              posterUrl: true,
              overview: true,
              externalId: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });
    }

    // Create or update Activity
    const existingActivity = await prisma.activity.findFirst({
      where: {
        ratingId: rating.id,
      },
    });

    if (existingActivity) {
      // Update existing activity (refresh createdAt for feed)
      await prisma.activity.update({
        where: { id: existingActivity.id },
        data: {
          createdAt: new Date(),
        },
      });
    } else {
      // Create new activity
      await prisma.activity.create({
        data: {
          type: ActivityType.RATING,
          userId,
          contentId,
          ratingId: rating.id,
        },
      });
    }

    res.json(rating);
  } catch (error) {
    console.error('Error creating/updating rating:', error);
    res.status(500).json({ error: 'Failed to create/update rating' });
  }
});

// DELETE /api/ratings/:id - Delete rating
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;

    // Find the rating and verify it belongs to the current user
    const rating = await prisma.rating.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!rating) {
      return res.status(404).json({ error: 'Rating not found' });
    }

    // Delete associated activity if exists
    await prisma.activity.deleteMany({
      where: {
        ratingId: id,
      },
    });

    // Delete the rating
    await prisma.rating.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting rating:', error);
    res.status(500).json({ error: 'Failed to delete rating' });
  }
});

export default router;

