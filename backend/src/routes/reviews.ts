import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken } from '../middleware/auth';
import { ActivityType } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// POST /api/reviews - Create or update review
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { contentId, body } = req.body;

    // Validate required fields
    if (!contentId || !body) {
      return res.status(400).json({ error: 'contentId and body are required' });
    }

    // Validate body is not empty
    if (typeof body !== 'string' || body.trim().length === 0) {
      return res.status(400).json({ error: 'Body cannot be empty' });
    }

    // Check if content exists
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if review already exists
    const existingReview = await prisma.review.findFirst({
      where: {
        userId,
        contentId,
      },
    });

    let review;

    if (existingReview) {
      // Update existing review
      review = await prisma.review.update({
        where: { id: existingReview.id },
        data: {
          body: body.trim(),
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
      // Create new review
      review = await prisma.review.create({
        data: {
          userId,
          contentId,
          body: body.trim(),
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
        reviewId: review.id,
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
          type: ActivityType.REVIEW,
          userId,
          contentId,
          reviewId: review.id,
        },
      });
    }

    res.json(review);
  } catch (error) {
    console.error('Error creating/updating review:', error);
    res.status(500).json({ error: 'Failed to create/update review' });
  }
});

// DELETE /api/reviews/:id - Delete review
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;

    // Find the review and verify it belongs to the current user
    const review = await prisma.review.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Delete associated activity if exists
    await prisma.activity.deleteMany({
      where: {
        reviewId: id,
      },
    });

    // Delete the review
    await prisma.review.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

export default router;

