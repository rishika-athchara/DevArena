import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db';
import { authenticate, generateToken, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';

export const authRouter = Router();

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  college: z.string().optional(),
  branch: z.string().optional(),
  graduationYear: z.number().optional(),
  role: z.enum(['USER', 'MANAGER', 'ADMIN']).optional().default('USER'),
});

const loginSchema = z.object({
  login: z.string().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

// POST /api/auth/register
authRouter.post('/register', async (req, res): Promise<void> => {
  try {
    const parseResult = registerSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.errors[0].message });
      return;
    }

    const { fullName, email, username, password, college, branch, graduationYear, role } = parseResult.data;

    // Check existing
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existing) {
      res.status(409).json({
        error: existing.email === email ? 'Email is already registered.' : 'Username is already taken.',
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        role: (role as Role) || Role.USER,
        profile: {
          create: {
            fullName,
            college: college || 'University Student',
            branch: branch || 'Computer Science',
            graduationYear: graduationYear || 2026,
            rating: 1500,
          },
        },
        streak: {
          create: {
            currentStreak: 1,
            longestStreak: 1,
          },
        },
      },
      include: {
        profile: true,
        streak: true,
      },
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'USER_REGISTER',
        targetType: 'User',
        targetId: user.id,
        details: `User registered with role ${user.role}`,
      },
    }).catch(() => {});

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        profile: user.profile,
        streak: user.streak,
      },
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

// POST /api/auth/login
authRouter.post('/login', async (req, res): Promise<void> => {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({ error: parseResult.error.errors[0].message });
      return;
    }

    const { login, password } = parseResult.data;

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: login }, { username: login }],
      },
      include: {
        profile: true,
        streak: true,
      },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid email/username or password.' });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      res.status(401).json({ error: 'Invalid email/username or password.' });
      return;
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'USER_LOGIN',
        targetType: 'User',
        targetId: user.id,
        details: `User logged in from ${req.ip || 'remote'}`,
      },
    }).catch(() => {});

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        profile: user.profile,
        streak: user.streak,
      },
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// GET /api/auth/me
authRouter.get('/me', authenticate, async (req, res): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      include: {
        profile: true,
        streak: true,
      },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'User account not found or deactivated.' });
      return;
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        profile: user.profile,
        streak: user.streak,
      },
    });
  } catch (err: any) {
    console.error('Me endpoint error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// POST /api/auth/switch-role (Development/Demo convenience)
authRouter.post('/switch-role', authenticate, async (req, res): Promise<void> => {
  try {
    const { targetRole } = req.body;
    if (!['USER', 'MANAGER', 'ADMIN'].includes(targetRole)) {
      res.status(400).json({ error: 'Invalid role specified.' });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: req.user!.userId },
      data: { role: targetRole as Role },
      include: { profile: true, streak: true },
    });

    const token = generateToken({
      userId: updated.id,
      email: updated.email,
      username: updated.username,
      role: updated.role,
    });

    res.json({
      token,
      user: {
        id: updated.id,
        email: updated.email,
        username: updated.username,
        role: updated.role,
        profile: updated.profile,
        streak: updated.streak,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to switch role' });
  }
});
