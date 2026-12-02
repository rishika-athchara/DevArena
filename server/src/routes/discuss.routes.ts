import { Router } from 'express';
import { prisma } from '../db';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { z } from 'zod';

export const discussRouter = Router();

// GET /api/discussions
discussRouter.get('/', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { category, search, page = '1', limit = '20' } = req.query;
    const where: any = {};
    if (category && category !== 'ALL') where.category = category as string;
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { content: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;

    const [discussions, total] = await Promise.all([
      prisma.discussion.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        include: {
          user: {
            select: {
              username: true,
              role: true,
              profile: { select: { fullName: true, rating: true } },
            },
          },
          _count: { select: { comments: true } },
        },
      }),
      prisma.discussion.count({ where }),
    ]);

    res.json({
      discussions: discussions.map((d) => ({
        id: d.id,
        title: d.title,
        category: d.category,
        content: d.content,
        upvotes: d.upvotes,
        viewsCount: d.viewsCount,
        isPinned: d.isPinned,
        author: d.user.username,
        authorRole: d.user.role,
        authorName: d.user.profile?.fullName || d.user.username,
        authorRating: d.user.profile?.rating || 1500,
        commentsCount: d._count.comments,
        createdAt: d.createdAt.toISOString(),
      })),
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve discussions' });
  }
});

const createDiscussionSchema = z.object({
  title: z.string().min(5),
  category: z.string().default('General'),
  content: z.string().min(10),
  problemId: z.string().optional(),
});

// POST /api/discussions
discussRouter.post('/', authenticate, async (req, res): Promise<void> => {
  try {
    const parse = createDiscussionSchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: parse.error.errors[0].message });
      return;
    }

    const { title, category, content, problemId } = parse.data;

    const discussion = await prisma.discussion.create({
      data: {
        userId: req.user!.userId,
        title,
        category,
        content,
        problemId: problemId || null,
      },
    });

    res.status(201).json(discussion);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create discussion' });
  }
});

// POST /api/discussions/:id/comments
discussRouter.post('/:id/comments', authenticate, async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!content || content.trim().length === 0) {
      res.status(400).json({ error: 'Comment content cannot be empty' });
      return;
    }

    const comment = await prisma.comment.create({
      data: {
        discussionId: id,
        userId: req.user!.userId,
        content: content.trim(),
      },
      include: {
        user: { select: { username: true, role: true } },
      },
    });

    res.status(201).json(comment);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
});
