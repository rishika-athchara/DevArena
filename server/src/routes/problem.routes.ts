import { Router } from 'express';
import { prisma } from '../db';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth';
import { Difficulty, Role } from '@prisma/client';
import { z } from 'zod';

export const problemRouter = Router();

// GET /api/problems - List all published problems
problemRouter.get('/', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { difficulty, category, search, company, page = '1', limit = '50' } = req.query;

    const where: any = { isPublished: true };

    if (difficulty && difficulty !== 'ALL') {
      where.difficulty = (difficulty as string).toUpperCase() as Difficulty;
    }

    if (category && category !== 'ALL') {
      where.categories = {
        some: {
          category: {
            slug: (category as string).toLowerCase(),
          },
        },
      };
    }

    if (company && company !== 'ALL') {
      where.companyTags = {
        has: company as string,
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { statement: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;

    const [problems, total] = await Promise.all([
      prisma.problem.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: { problemNumber: 'asc' },
        include: {
          categories: { include: { category: true } },
          tags: { include: { tag: true } },
          _count: {
            select: { submissions: true },
          },
        },
      }),
      prisma.problem.count({ where }),
    ]);

    // Check user bookmarks / solved status if logged in
    let userBookmarks: string[] = [];
    let userSolved: string[] = [];

    if (req.user) {
      const [bookmarks, solvedSubs] = await Promise.all([
        prisma.bookmark.findMany({
          where: { userId: req.user.userId },
          select: { problemId: true },
        }),
        prisma.submission.findMany({
          where: { userId: req.user.userId, verdict: 'ACCEPTED' },
          select: { problemId: true },
          distinct: ['problemId'],
        }),
      ]);
      userBookmarks = bookmarks.map((b) => b.problemId);
      userSolved = solvedSubs.map((s) => s.problemId);
    }

    const formatted = problems.map((p) => {
      const acceptanceRate =
        p.submissionsCount > 0
          ? Math.round((p.acceptedCount / p.submissionsCount) * 1000) / 10
          : 0;

      return {
        id: p.id,
        problemNumber: p.problemNumber,
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        score: p.score,
        submissionsCount: p.submissionsCount,
        acceptedCount: p.acceptedCount,
        acceptanceRate,
        companyTags: p.companyTags,
        categories: p.categories.map((c) => c.category.name),
        tags: p.tags.map((t) => t.tag.name),
        isBookmarked: userBookmarks.includes(p.id),
        isSolved: userSolved.includes(p.id),
      };
    });

    res.json({
      problems: formatted,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err: any) {
    console.error('List problems error:', err);
    res.status(500).json({ error: 'Failed to retrieve problems' });
  }
});

// GET /api/problems/:slug - Problem details with ONLY sample test cases for students
problemRouter.get('/:slug', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { slug } = req.params;

    const problem = await prisma.problem.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
      include: {
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
        starterCodes: true,
        testCases: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!problem) {
      res.status(404).json({ error: 'Problem not found' });
      return;
    }

    // Role check: Only MANAGER or ADMIN can see hidden test cases!
    const canSeeHidden = req.user?.role === Role.ADMIN || req.user?.role === Role.MANAGER;
    const filteredTestCases = canSeeHidden
      ? problem.testCases
      : problem.testCases.filter((tc) => tc.isSample || !tc.isHidden);

    // Starter codes formatted by language
    const starterCodeMap: Record<string, string> = {};
    for (const sc of problem.starterCodes) {
      starterCodeMap[sc.languageId] = sc.code;
    }

    res.json({
      id: problem.id,
      problemNumber: problem.problemNumber,
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
      score: problem.score,
      statement: problem.statement,
      inputFormat: problem.inputFormat,
      outputFormat: problem.outputFormat,
      constraints: problem.constraints,
      editorial: problem.editorial,
      prohibitedKeywords: problem.prohibitedKeywords,
      companyTags: problem.companyTags,
      timeLimitMs: problem.timeLimitMs,
      memoryLimitMb: problem.memoryLimitMb,
      categories: problem.categories.map((c) => c.category.name),
      tags: problem.tags.map((t) => t.tag.name),
      testCases: filteredTestCases.map((tc) => ({
        id: tc.id,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        explanation: tc.explanation,
        isSample: tc.isSample,
        isHidden: tc.isHidden,
      })),
      starterCode: starterCodeMap,
    });
  } catch (err: any) {
    console.error('Problem details error:', err);
    res.status(500).json({ error: 'Failed to retrieve problem details' });
  }
});

// Problem Management Schema for Manager / Admin
const problemMutationSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  score: z.number().default(100),
  statement: z.string().min(10),
  inputFormat: z.string().min(5),
  outputFormat: z.string().min(5),
  constraints: z.string().min(5),
  editorial: z.string().optional(),
  prohibitedKeywords: z.array(z.string()).default([]),
  companyTags: z.array(z.string()).default([]),
  testCases: z.array(
    z.object({
      input: z.string(),
      expectedOutput: z.string(),
      explanation: z.string().optional(),
      isSample: z.boolean().default(false),
      isHidden: z.boolean().default(true),
    })
  ).min(1, 'At least 1 test case is required'),
});

// POST /api/problems - Create problem (Manager / Admin)
problemRouter.post('/', authenticate, requireRole([Role.MANAGER, Role.ADMIN]), async (req, res): Promise<void> => {
  try {
    const parseResult = problemMutationSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.errors[0].message });
      return;
    }

    const data = parseResult.data;

    // Get max problem number
    const maxNumber = await prisma.problem.aggregate({
      _max: { problemNumber: true },
    });
    const nextNumber = (maxNumber._max.problemNumber || 0) + 1;

    const created = await prisma.problem.create({
      data: {
        problemNumber: nextNumber,
        title: data.title,
        slug: data.slug,
        difficulty: data.difficulty,
        score: data.score,
        statement: data.statement,
        inputFormat: data.inputFormat,
        outputFormat: data.outputFormat,
        constraints: data.constraints,
        editorial: data.editorial,
        prohibitedKeywords: data.prohibitedKeywords,
        companyTags: data.companyTags,
        testCases: {
          create: data.testCases.map((tc, idx) => ({
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            explanation: tc.explanation,
            isSample: tc.isSample,
            isHidden: tc.isHidden,
            orderIndex: idx + 1,
          })),
        },
      },
      include: {
        testCases: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        action: 'PROBLEM_CREATE',
        targetType: 'Problem',
        targetId: created.id,
        details: `Created problem "${created.title}" with ${created.testCases.length} test cases`,
      },
    }).catch(() => {});

    res.status(201).json(created);
  } catch (err: any) {
    console.error('Create problem error:', err);
    res.status(500).json({ error: err?.message || 'Failed to create problem' });
  }
});

// PUT /api/problems/:id - Update problem (Manager / Admin)
problemRouter.put('/:id', authenticate, requireRole([Role.MANAGER, Role.ADMIN]), async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const parseResult = problemMutationSchema.partial().safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.errors[0].message });
      return;
    }

    const data = parseResult.data;

    const updated = await prisma.problem.update({
      where: { id },
      data: {
        ...(data.title ? { title: data.title } : {}),
        ...(data.slug ? { slug: data.slug } : {}),
        ...(data.difficulty ? { difficulty: data.difficulty } : {}),
        ...(data.score ? { score: data.score } : {}),
        ...(data.statement ? { statement: data.statement } : {}),
        ...(data.inputFormat ? { inputFormat: data.inputFormat } : {}),
        ...(data.outputFormat ? { outputFormat: data.outputFormat } : {}),
        ...(data.constraints ? { constraints: data.constraints } : {}),
        ...(data.editorial !== undefined ? { editorial: data.editorial } : {}),
        ...(data.prohibitedKeywords ? { prohibitedKeywords: data.prohibitedKeywords } : {}),
        ...(data.companyTags ? { companyTags: data.companyTags } : {}),
      },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to update problem' });
  }
});

// DELETE /api/problems/:id - Delete problem (Admin only)
problemRouter.delete('/:id', authenticate, requireRole([Role.ADMIN]), async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.problem.delete({ where: { id } });
    res.json({ success: true, message: 'Problem deleted successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to delete problem' });
  }
});
