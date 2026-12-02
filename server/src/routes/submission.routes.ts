import { Router } from 'express';
import { prisma } from '../db';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { Verdict } from '@prisma/client';

export const submissionRouter = Router();

// GET /api/submissions - List submissions with filtering
submissionRouter.get('/', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { problemId, verdict, userOnly, page = '1', limit = '20' } = req.query;

    const where: any = {};
    if (problemId) where.problemId = problemId as string;
    if (verdict && verdict !== 'ALL') where.verdict = (verdict as string).toUpperCase() as Verdict;
    if (userOnly === 'true' && req.user) where.userId = req.user.userId;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;

    const [submissions, total] = await Promise.all([
      prisma.submission.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          problem: { select: { title: true, slug: true } },
          user: { select: { username: true } },
        },
      }),
      prisma.submission.count({ where }),
    ]);

    res.json({
      submissions: submissions.map((s) => ({
        id: s.id,
        problemId: s.problemId,
        problemTitle: s.problem.title,
        problemSlug: s.problem.slug,
        username: s.user.username,
        language: s.language,
        verdict: s.verdict,
        score: s.score,
        runtime: s.runtimeMs ? `${s.runtimeMs} ms` : '0 ms',
        memory: s.memoryMb ? `${s.memoryMb} MB` : '0 MB',
        passedCases: s.passedCases,
        totalCases: s.totalCases,
        submittedAt: s.createdAt.toISOString(),
      })),
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve submissions' });
  }
});

// GET /api/submissions/:id
submissionRouter.get('/:id', authenticate, async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const sub = await prisma.submission.findUnique({
      where: { id },
      include: {
        problem: { select: { title: true, slug: true } },
        user: { select: { username: true } },
        results: true,
      },
    });

    if (!sub) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    res.json(sub);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve submission' });
  }
});
