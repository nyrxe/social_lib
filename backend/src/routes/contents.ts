import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken } from '../middleware/auth';
import { ContentType } from '@prisma/client';

const router = Router();

// GET /api/contents/:id - Get single content with stats
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const content = await prisma.content.findUnique({
      where: { id },
      select: {
        id: true,
        type: true,
        externalId: true,
        title: true,
        year: true,
        posterUrl: true,
        overview: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Calculate stats
    const [ratingStats, reviewCount] = await Promise.all([
      prisma.rating.aggregate({
        where: { contentId: id },
        _avg: { score: true },
        _count: true,
      }),
      prisma.review.count({
        where: { contentId: id },
      }),
    ]);

    const response = {
      ...content,
      stats: {
        avgRating: ratingStats._avg.score ? Number(ratingStats._avg.score.toFixed(1)) : null,
        ratingCount: ratingStats._count,
        reviewCount,
      },
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching content:', error);
    res.status(500).json({ error: 'Failed to fetch content' });
  }
});

// GET /api/contents/search - Search contents
router.get('/search', async (req: Request, res: Response) => {
  try {
    const q = req.query.q as string | undefined;
    const type = req.query.type as ContentType | undefined;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit as string) || 10));
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (q && q.trim().length > 0) {
      where.title = {
        contains: q.trim(),
        mode: 'insensitive' as const,
      };
    }

    if (type && Object.values(ContentType).includes(type)) {
      where.type = type;
    }

    // Get total count for pagination
    const totalCount = await prisma.content.count({ where });

    // Fetch contents
    const contents = await prisma.content.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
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
    });

    res.json({
      items: contents,
      page,
      limit,
      totalCount,
    });
  } catch (error) {
    console.error('Error searching contents:', error);
    res.status(500).json({ error: 'Failed to search contents' });
  }
});

// POST /api/contents - Create content (protected)
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { type, externalId, title, year, posterUrl, overview } = req.body;

    // Validate required fields
    if (!type || !externalId || !title) {
      return res.status(400).json({ error: 'type, externalId, and title are required' });
    }

    // Validate type
    if (!Object.values(ContentType).includes(type)) {
      return res.status(400).json({ error: 'Invalid type. Must be MOVIE or BOOK' });
    }

    // Check if content already exists
    const existingContent = await prisma.content.findUnique({
      where: {
        type_externalId: {
          type,
          externalId,
        },
      },
    });

    if (existingContent) {
      return res.status(409).json({ error: 'Content already exists' });
    }

    // Create content
    const content = await prisma.content.create({
      data: {
        type,
        externalId,
        title: title.trim(),
        year: year ? parseInt(year) : null,
        posterUrl: posterUrl?.trim() || null,
        overview: overview?.trim() || null,
      },
    });

    res.status(201).json(content);
  } catch (error) {
    console.error('Error creating content:', error);

    // Handle unique constraint violation
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return res.status(409).json({ error: 'Content already exists' });
    }

    res.status(500).json({ error: 'Failed to create content' });
  }
});

export default router;

