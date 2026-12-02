import { Router } from 'express';
import { prisma } from '../db';
import { authenticate, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';

export const managerRouter = Router();

// Require Manager or Admin privileges
managerRouter.use(authenticate, requireRole([Role.MANAGER, Role.ADMIN]));

// GET /api/manager/stats - Content and contest statistics
managerRouter.get('/stats', async (_req, res): Promise<void> => {
  try {
    const [
      totalProblems,
      totalTestCases,
      hiddenTestCases,
      totalContests,
      liveContests,
      totalSubmissions,
      pendingSubmissions,
    ] = await Promise.all([
      prisma.problem.count(),
      prisma.testCase.count(),
      prisma.testCase.count({ where: { isHidden: true } }),
      prisma.contest.count(),
      prisma.contest.count({ where: { status: 'LIVE' } }),
      prisma.submission.count(),
      prisma.submission.count({ where: { verdict: 'PENDING' } }),
    ]);

    res.json({
      totalProblems,
      totalTestCases,
      hiddenTestCases,
      totalContests,
      liveContests,
      totalSubmissions,
      pendingSubmissions,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load manager metrics' });
  }
});

// POST /api/manager/announcements - Publish platform announcement
managerRouter.post('/announcements', async (req, res): Promise<void> => {
  try {
    const { title, content, priority = 'normal' } = req.body;
    if (!title || !content) {
      res.status(400).json({ error: 'Title and content are required' });
      return;
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        authorName: req.user?.username || 'DevArena Manager',
        priority,
      },
    });

    res.status(201).json(announcement);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create announcement' });
  }
});
