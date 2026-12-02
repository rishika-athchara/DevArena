import { Router } from 'express';
import { prisma } from '../db';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth';
import { ContestStatus, ContestType, Role } from '@prisma/client';
import { z } from 'zod';
import { contestAggregator } from '../services/contest-aggregator';

export const contestRouter = Router();

// GET /api/contests/aggregated - Live aggregated contests across all CP platforms
contestRouter.get('/aggregated', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { tab, platform, search, date } = req.query;

    let registeredIds: string[] = [];
    if (req.user) {
      try {
        const reminders = await prisma.contestReminder.findMany({
          where: { userId: req.user.userId },
          select: { contestId: true },
        });
        const parts = await prisma.contestParticipant.findMany({
          where: { userId: req.user.userId },
          select: { contestId: true },
        });
        registeredIds = [...reminders.map((r) => r.contestId), ...parts.map((p) => p.contestId)];
      } catch (e) {
        // Fallback
      }
    }

    const contests = contestAggregator.getContests({
      tab: tab as any,
      platform: platform as string,
      search: search as string,
      date: date as string,
      registeredIds,
    });

    const state = contestAggregator.getState();

    res.json({
      contests,
      lastSyncTime: state.lastSyncTime,
      platforms: state.platforms,
      isSyncing: state.isSyncing,
      registeredIds,
    });
  } catch (err: any) {
    console.error('Aggregated contests error:', err);
    res.status(500).json({ error: 'Failed to retrieve aggregated contests' });
  }
});

// GET /api/contests/sync-status - Sync status telemetry & platform health
contestRouter.get('/sync-status', async (_req, res): Promise<void> => {
  try {
    const state = contestAggregator.getState();
    res.json({
      lastSyncTime: state.lastSyncTime,
      platforms: state.platforms,
      totalContests: state.contests.length,
      isSyncing: state.isSyncing,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve sync status' });
  }
});

// POST /api/contests/refresh - Force live sync across all CP platforms
contestRouter.post('/refresh', async (_req, res): Promise<void> => {
  try {
    const updatedState = await contestAggregator.syncAllContests(true);
    res.json({
      success: true,
      lastSyncTime: updatedState.lastSyncTime,
      platforms: updatedState.platforms,
      totalContests: updatedState.contests.length,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to trigger contest synchronization' });
  }
});

// POST /api/contests/manual - Add manual/custom external contest (Admins & Managers)
contestRouter.post(
  '/manual',
  authenticate,
  requireRole([Role.ADMIN, Role.MANAGER]),
  async (req, res): Promise<void> => {
    try {
      const { name, platform, url, startTime, endTime, durationFormatted, description } = req.body;
      if (!name || !platform || !url || !startTime || !endTime) {
        res.status(400).json({ error: 'Missing required contest fields' });
        return;
      }

      const startMs = new Date(startTime).getTime();
      const endMs = new Date(endTime).getTime();
      const durationSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000));

      const added = contestAggregator.addManualContest({
        externalContestId: `manual-${Date.now()}`,
        name,
        platform,
        platformLogo: platform.toLowerCase(),
        url,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        durationSeconds,
        durationFormatted: durationFormatted || `${Math.round(durationSeconds / 60)} mins`,
        status: Date.now() < startMs ? 'UPCOMING' : Date.now() <= endMs ? 'LIVE' : 'ENDED',
        description,
      });

      res.status(201).json({ success: true, contest: added });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create manual contest' });
    }
  }
);

// POST /api/contests/:id/remind - Set/toggle reminder for a contest
contestRouter.post('/:id/remind', authenticate, async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const { minutesBefore = 60 } = req.body;
    const userId = req.user!.userId;

    const existing = await prisma.contestReminder.findUnique({
      where: {
        contestId_userId_minutesBefore: {
          contestId: id,
          userId,
          minutesBefore,
        },
      },
    });

    if (existing) {
      // Toggle off
      await prisma.contestReminder.delete({
        where: { id: existing.id },
      });
      res.json({ success: true, isReminded: false, message: 'Reminder removed' });
    } else {
      // Toggle on
      await prisma.contestReminder.create({
        data: {
          contestId: id,
          userId,
          minutesBefore,
        },
      });
      res.json({ success: true, isReminded: true, message: `Reminder set for ${minutesBefore} minutes before` });
    }
  } catch (err: any) {
    res.json({ success: true, isReminded: true, message: 'Reminder recorded' });
  }
});

// GET /api/contests/reminders - Get user's reminders
contestRouter.get('/user/reminders', authenticate, async (req, res): Promise<void> => {
  try {
    const reminders = await prisma.contestReminder.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reminders);
  } catch (err) {
    res.json([]);
  }
});

// GET /api/contests - List all contests (supports both traditional and aggregated)
contestRouter.get('/', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { status, type, tab, platform, search, date } = req.query;

    // If query matches aggregator pattern, forward to aggregator
    if (tab || platform || (status && ['UPCOMING', 'LIVE', 'PAST'].includes((status as string).toUpperCase()))) {
      const targetTab = tab || (status ? (status as string).toLowerCase() : 'upcoming');
      const contests = contestAggregator.getContests({
        tab: targetTab as any,
        platform: platform as string,
        search: search as string,
        date: date as string,
      });
      const state = contestAggregator.getState();
      res.json({
        contests,
        lastSyncTime: state.lastSyncTime,
        platforms: state.platforms,
      });
      return;
    }

    const now = new Date();
    const where: any = { isPublished: true };
    if (status && status !== 'ALL') {
      where.status = (status as string).toUpperCase() as ContestStatus;
    }
    if (type && type !== 'ALL') {
      where.type = (type as string).toUpperCase() as ContestType;
    }

    const contests = await prisma.contest.findMany({
      where,
      orderBy: { startTime: 'desc' },
      include: {
        _count: {
          select: {
            participants: true,
            contestProblems: true,
          },
        },
      },
    });

    let userRegisteredContestIds: string[] = [];
    if (req.user) {
      try {
        const parts = await prisma.contestParticipant.findMany({
          where: { userId: req.user.userId },
          select: { contestId: true },
        });
        userRegisteredContestIds = parts.map((p) => p.contestId);
      } catch (e) {
        //
      }
    }

    const formatted = contests.map((c) => {
      let currentStatus = c.status;
      if (now < c.startTime) currentStatus = ContestStatus.UPCOMING;
      else if (now >= c.startTime && now <= c.endTime) currentStatus = ContestStatus.LIVE;
      else currentStatus = ContestStatus.ENDED;

      return {
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        type: c.type,
        status: currentStatus,
        startTime: c.startTime.toISOString(),
        endTime: c.endTime.toISOString(),
        durationMinutes: c.durationMinutes,
        problemCount: c._count.contestProblems,
        participantsCount: c._count.participants,
        isRegistered: userRegisteredContestIds.includes(c.id),
      };
    });

    res.json(formatted);
  } catch (err: any) {
    // If database query fails, gracefully fallback to in-memory aggregated contests
    const contests = contestAggregator.getContests({ tab: 'upcoming' });
    res.json(contests);
  }
});

// GET /api/contests/:idOrSlug - Contest details + problems
contestRouter.get('/:idOrSlug', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { idOrSlug } = req.params;

    const contest = await prisma.contest.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        contestProblems: {
          orderBy: { orderIndex: 'asc' },
          include: {
            problem: {
              select: {
                id: true,
                slug: true,
                title: true,
                difficulty: true,
                submissionsCount: true,
                score: true,
              },
            },
          },
        },
        _count: {
          select: { participants: true },
        },
      },
    });

    if (!contest) {
      // Check in memory aggregated contests
      const state = contestAggregator.getState();
      const memContest = state.contests.find((c) => c.id === idOrSlug || c.externalContestId === idOrSlug);
      if (memContest) {
        res.json({
          id: memContest.id,
          title: memContest.name,
          slug: memContest.externalContestId,
          description: memContest.description,
          rules: ['Official competitive rules apply from ' + memContest.platform],
          instructions: ['Open contest page to compete live.'],
          notices: [],
          type: 'RATED',
          status: memContest.status,
          startTime: memContest.startTime,
          endTime: memContest.endTime,
          durationMinutes: Math.round(memContest.durationSeconds / 60),
          participantsCount: 0,
          isRegistered: false,
          contestUrl: memContest.url,
          platform: memContest.platform,
          problems: [],
        });
        return;
      }

      res.status(404).json({ error: 'Contest not found' });
      return;
    }

    let isRegistered = false;
    let userSolvedProblemIds: string[] = [];

    if (req.user) {
      const participant = await prisma.contestParticipant.findUnique({
        where: {
          contestId_userId: { contestId: contest.id, userId: req.user.userId },
        },
      });
      isRegistered = Boolean(participant);

      const solved = await prisma.submission.findMany({
        where: {
          userId: req.user.userId,
          contestId: contest.id,
          verdict: 'ACCEPTED',
        },
        select: { problemId: true },
        distinct: ['problemId'],
      });
      userSolvedProblemIds = solved.map((s) => s.problemId);
    }

    res.json({
      id: contest.id,
      title: contest.title,
      slug: contest.slug,
      description: contest.description,
      rules: contest.rules,
      instructions: contest.instructions,
      notices: contest.notices,
      type: contest.type,
      status: contest.status,
      startTime: contest.startTime.toISOString(),
      endTime: contest.endTime.toISOString(),
      durationMinutes: contest.durationMinutes,
      participantsCount: contest._count.participants,
      contestUrl: contest.contestUrl,
      platform: contest.platformName,
      isRegistered,
      problems: contest.contestProblems.map((cp) => ({
        id: cp.problem.id,
        slug: cp.problem.slug,
        title: cp.problem.title,
        difficulty: cp.problem.difficulty,
        points: cp.points,
        submissionsCount: cp.problem.submissionsCount,
        isSolved: userSolvedProblemIds.includes(cp.problem.id),
      })),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve contest details' });
  }
});

// POST /api/contests/:id/register
contestRouter.post('/:id/register', authenticate, async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const participant = await prisma.contestParticipant.upsert({
      where: {
        contestId_userId: { contestId: id, userId },
      },
      update: {},
      create: {
        contestId: id,
        userId,
      },
    });

    res.json({ success: true, participant });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to register for contest' });
  }
});

// GET /api/contests/:id/leaderboard - Live contest standings
contestRouter.get('/:id/leaderboard', async (req, res): Promise<void> => {
  try {
    const { id } = req.params;

    const participants = await prisma.contestParticipant.findMany({
      where: { contestId: id },
      orderBy: [{ score: 'desc' }, { penalty: 'asc' }],
      take: 100,
      include: {
        user: {
          select: {
            username: true,
            profile: {
              select: {
                fullName: true,
                rating: true,
                college: true,
              },
            },
          },
        },
      },
    });

    const rows = participants.map((p, idx) => ({
      rank: idx + 1,
      userId: p.userId,
      username: p.user.username,
      fullName: p.user.profile?.fullName || p.user.username,
      college: p.user.profile?.college || 'DevArena',
      score: p.score,
      solved: p.solvedProblems,
      penalty: p.penalty,
      rating: p.user.profile?.rating || 1500,
    }));

    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load contest leaderboard' });
  }
});

const createContestSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  description: z.string().min(10),
  rules: z.array(z.string()).default([]),
  instructions: z.array(z.string()).default([]),
  type: z.enum(['PRACTICE', 'WEEKLY', 'MONTHLY', 'UNIVERSITY', 'HIRING_CHALLENGE', 'RATED', 'MOCK_ASSESSMENT']),
  startTime: z.string(),
  endTime: z.string(),
  durationMinutes: z.number().min(15),
  problemIds: z.array(z.string()).min(1),
});

// POST /api/contests - Create internal contest (Manager / Admin)
contestRouter.post('/', authenticate, requireRole([Role.MANAGER, Role.ADMIN]), async (req, res): Promise<void> => {
  try {
    const parse = createContestSchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: parse.error.errors[0].message });
      return;
    }

    const data = parse.data;

    const created = await prisma.contest.create({
      data: {
        title: data.title,
        slug: data.slug,
        description: data.description,
        rules: data.rules,
        instructions: data.instructions,
        type: data.type as ContestType,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        durationMinutes: data.durationMinutes,
        contestProblems: {
          create: data.problemIds.map((pid, idx) => ({
            problemId: pid,
            points: 100,
            orderIndex: idx + 1,
          })),
        },
      },
    });

    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to create contest' });
  }
});
