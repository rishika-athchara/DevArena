import { Router } from 'express';
import { prisma } from '../db';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { executeCode } from '../services/execution.service';
import { Verdict } from '@prisma/client';
import { z } from 'zod';

export const compilerRouter = Router();

// GET /api/compiler/languages
compilerRouter.get('/languages', async (_req, res): Promise<void> => {
  try {
    const langs = await prisma.programmingLanguage.findMany({
      where: { isExecutable: true },
      orderBy: { name: 'asc' },
    });
    res.json(langs);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve languages' });
  }
});

const runSchema = z.object({
  code: z.string().min(1, 'Source code cannot be empty'),
  language: z.string().min(1, 'Language must be specified'),
  problemId: z.string().optional(),
  customInput: z.string().optional(),
  sampleTestCases: z
    .array(
      z.object({
        id: z.string(),
        input: z.string(),
        expectedOutput: z.string(),
      })
    )
    .optional(),
});

// POST /api/compiler/run - Run code against visible samples and custom input
compilerRouter.post('/run', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const parseResult = runSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.errors[0].message });
      return;
    }

    const { code, language, problemId, customInput, sampleTestCases } = parseResult.data;

    let testCasesToRun: Array<{ id: string; input: string; expectedOutput: string; isSample?: boolean }> = [];
    let prohibitedKeywords: string[] = [];

    if (problemId) {
      const problem = await prisma.problem.findUnique({
        where: { id: problemId },
        include: {
          testCases: {
            where: { isSample: true },
            orderBy: { orderIndex: 'asc' },
          },
        },
      });

      if (problem) {
        prohibitedKeywords = problem.prohibitedKeywords;
        testCasesToRun = problem.testCases.map((tc) => ({
          id: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isSample: true,
        }));
      }
    }

    if (sampleTestCases && sampleTestCases.length > 0) {
      testCasesToRun = sampleTestCases;
    }

    if (customInput !== undefined && customInput !== null && customInput.trim().length > 0) {
      testCasesToRun = [
        {
          id: 'custom-case',
          input: customInput,
          expectedOutput: '',
          isSample: true,
        },
        ...testCasesToRun,
      ];
    }

    if (testCasesToRun.length === 0) {
      testCasesToRun = [
        {
          id: 'default-empty',
          input: '',
          expectedOutput: '',
          isSample: true,
        },
      ];
    }

    const result = await executeCode(code, language, testCasesToRun, prohibitedKeywords);

    res.json({
      verdict: result.verdict,
      runtimeMs: result.runtimeMs,
      memoryMb: result.memoryMb,
      passedCases: result.passedCases,
      totalCases: result.totalCases,
      errorMessage: result.errorMessage,
      results: result.caseResults,
    });
  } catch (err: any) {
    console.error('Compiler run error:', err);
    res.status(500).json({ error: err?.message || 'Code execution failed' });
  }
});

const submitSchema = z.object({
  code: z.string().min(1, 'Source code cannot be empty'),
  language: z.string().min(1, 'Language must be specified'),
  problemId: z.string().min(1, 'Problem ID is required'),
  contestId: z.string().optional(),
});

// POST /api/compiler/submit - Official submission evaluated against all server-side test cases!
compilerRouter.post('/submit', authenticate, async (req, res): Promise<void> => {
  try {
    const parseResult = submitSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.errors[0].message });
      return;
    }

    const { code, language, problemId, contestId } = parseResult.data;
    const userId = req.user!.userId;

    // Fetch problem and ALL test cases (including hidden server-side test cases)
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: {
        testCases: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!problem) {
      res.status(404).json({ error: 'Problem not found' });
      return;
    }

    if (problem.testCases.length === 0) {
      res.status(400).json({ error: 'This problem does not have test cases configured.' });
      return;
    }

    // Execute against all test cases
    const execResult = await executeCode(code, language, problem.testCases, problem.prohibitedKeywords);

    const isAccepted = execResult.verdict === Verdict.ACCEPTED;

    // Check if user has previously solved this problem
    const previouslyAccepted = await prisma.submission.findFirst({
      where: {
        userId,
        problemId,
        verdict: Verdict.ACCEPTED,
      },
    });

    const isFirstTimeSolve = isAccepted && !previouslyAccepted;

    // Record submission in database
    const submission = await prisma.submission.create({
      data: {
        userId,
        problemId,
        contestId: contestId || null,
        language,
        code,
        verdict: execResult.verdict,
        score: isAccepted ? problem.score : 0,
        runtimeMs: execResult.runtimeMs,
        memoryMb: execResult.memoryMb,
        passedCases: execResult.passedCases,
        totalCases: execResult.totalCases,
        errorMessage: execResult.errorMessage || null,
        results: {
          create: execResult.caseResults.map((cr) => ({
            testCaseId: cr.testCaseId,
            verdict: cr.passed ? Verdict.ACCEPTED : execResult.verdict,
            actualOutput: cr.actualOutput,
            runtimeMs: cr.runtimeMs,
          })),
        },
      },
    });

    // Update Problem Statistics
    await prisma.problem.update({
      where: { id: problemId },
      data: {
        submissionsCount: { increment: 1 },
        ...(isFirstTimeSolve ? { acceptedCount: { increment: 1 } } : {}),
      },
    });

    // Update User Profile & Streaks ONLY if accepted or to update submission count
    const userProfile = await prisma.userProfile.findUnique({ where: { userId } });
    if (userProfile) {
      const nextTotal = userProfile.totalSubmissions + 1;
      const nextAccepted = isAccepted ? userProfile.acceptedSubmissions + 1 : userProfile.acceptedSubmissions;
      const nextRate = parseFloat(((nextAccepted / nextTotal) * 100).toFixed(1));

      await prisma.userProfile.update({
        where: { userId },
        data: {
          totalSubmissions: nextTotal,
          acceptedSubmissions: nextAccepted,
          acceptanceRate: nextRate,
          ...(isFirstTimeSolve
            ? {
                problemsSolved: { increment: 1 },
                rating: { increment: 5 },
                maxRating: Math.max(userProfile.maxRating, userProfile.rating + 5),
              }
            : {}),
        },
      });
    }

    // Update streak if today is active
    await prisma.userStreak.upsert({
      where: { userId },
      update: {
        lastActiveDay: new Date(),
        currentStreak: { increment: 1 },
      },
      create: {
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDay: new Date(),
      },
    });

    // Update contest score if submission is part of an active contest
    if (contestId && isAccepted) {
      await prisma.contestParticipant.upsert({
        where: {
          contestId_userId: { contestId, userId },
        },
        update: {
          score: { increment: problem.score },
          solvedProblems: { increment: 1 },
        },
        create: {
          contestId,
          userId,
          score: problem.score,
          solvedProblems: 1,
        },
      });
    }

    // Sanitized response for client: hidden test cases are never exposed
    const sanitizedResults = execResult.caseResults.map((cr, idx) => {
      const tc = problem.testCases[idx];
      return {
        testCaseId: cr.testCaseId,
        passed: cr.passed,
        actualOutput: tc?.isHidden ? (cr.passed ? 'Hidden Case Passed' : 'Hidden Case Failed') : cr.actualOutput,
        expectedOutput: tc?.isHidden ? 'Hidden' : cr.expectedOutput,
        isSample: tc?.isSample ?? false,
        runtimeMs: cr.runtimeMs,
      };
    });

    res.json({
      submissionId: submission.id,
      verdict: submission.verdict,
      score: submission.score,
      runtimeMs: submission.runtimeMs,
      memoryMb: submission.memoryMb,
      passedCases: submission.passedCases,
      totalCases: submission.totalCases,
      errorMessage: submission.errorMessage,
      results: sanitizedResults,
      isFirstTimeSolve,
    });
  } catch (err: any) {
    console.error('Compiler submit error:', err);
    res.status(500).json({ error: err?.message || 'Submission failed' });
  }
});
