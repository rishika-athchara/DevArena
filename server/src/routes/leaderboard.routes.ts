import { Router } from 'express';
import { prisma } from '../db';

export const leaderboardRouter = Router();

// GET /api/leaderboard - Global, College, or Weekly rankings
leaderboardRouter.get('/', async (req, res): Promise<void> => {
  try {
    const { type = 'GLOBAL', limit = '50' } = req.query;
    const limitNum = parseInt(limit as string, 10) || 50;

    const users = await prisma.user.findMany({
      where: { isActive: true },
      take: limitNum,
      orderBy: [
        { profile: { rating: 'desc' } },
        { profile: { problemsSolved: 'desc' } },
      ],
      include: {
        profile: true,
        streak: true,
        _count: {
          select: { contestParts: true },
        },
      },
    });

    const rows = users.map((u, idx) => ({
      rank: idx + 1,
      userId: u.id,
      username: u.username,
      fullName: u.profile?.fullName || u.username,
      college: u.profile?.college || 'DevArena',
      rating: u.profile?.rating || 1500,
      maxRating: u.profile?.maxRating || 1500,
      problemsSolved: u.profile?.problemsSolved || 0,
      totalSubmissions: u.profile?.totalSubmissions || 0,
      accuracy: u.profile?.acceptanceRate || 0,
      streak: u.streak?.currentStreak || 0,
      contestsJoined: u._count.contestParts,
    }));

    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve leaderboard' });
  }
});
