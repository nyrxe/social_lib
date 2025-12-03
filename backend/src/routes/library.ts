import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken } from '../middleware/auth';
import { LibraryStatus } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Valid LibraryStatus values
const validStatuses: LibraryStatus[] = [
  LibraryStatus.WATCHED,
  LibraryStatus.TO_WATCH,
  LibraryStatus.READ,
  LibraryStatus.TO_READ,
];

// GET /api/library - Get current user's library items
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const status = req.query.status as LibraryStatus | undefined;

    // Validate status if provided
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    // Build where clause
    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    // Fetch library items with related content
    const libraryItems = await prisma.userLibraryItem.findMany({
      where,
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(libraryItems);
  } catch (error) {
    console.error('Error fetching library items:', error);
    res.status(500).json({ error: 'Failed to fetch library items' });
  }
});

// POST /api/library - Create or update library item
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { contentId, status } = req.body;

    // Validate required fields
    if (!contentId || !status) {
      return res.status(400).json({ error: 'contentId and status are required' });
    }

    // Validate status
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    // Check if content exists
    const content = await prisma.content.findUnique({
      where: { id: contentId },
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if library item already exists
    const existingItem = await prisma.userLibraryItem.findFirst({
      where: {
        userId,
        contentId,
      },
    });

    let libraryItem;

    if (existingItem) {
      // Update existing item
      libraryItem = await prisma.userLibraryItem.update({
        where: { id: existingItem.id },
        data: {
          status,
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
      // Create new item
      libraryItem = await prisma.userLibraryItem.create({
        data: {
          userId,
          contentId,
          status,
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

    res.json(libraryItem);
  } catch (error) {
    console.error('Error creating/updating library item:', error);
    
    // Handle unique constraint violation
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return res.status(400).json({ error: 'Library item already exists' });
    }

    res.status(500).json({ error: 'Failed to create/update library item' });
  }
});

// DELETE /api/library/:id - Delete library item
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;

    // Find the library item and verify it belongs to the current user
    const libraryItem = await prisma.userLibraryItem.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!libraryItem) {
      return res.status(404).json({ error: 'Library item not found' });
    }

    // Delete the library item
    await prisma.userLibraryItem.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting library item:', error);
    res.status(500).json({ error: 'Failed to delete library item' });
  }
});

export default router;

