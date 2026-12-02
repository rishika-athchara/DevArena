import { Router } from 'express';
import { prisma } from '../db';
import { authenticate, optionalAuthenticate } from '../middleware/auth';

export const courseRouter = Router();

// GET /api/courses
courseRouter.get('/', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const courses = await prisma.course.findMany({
      where: { isPublished: true },
      include: {
        _count: {
          select: { lessons: true },
        },
      },
    });

    let userEnrolledIds: string[] = [];
    if (req.user) {
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: req.user.userId },
        select: { courseId: true },
      });
      userEnrolledIds = enrollments.map((e) => e.courseId);
    }

    res.json(
      courses.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        summary: c.summary,
        description: c.description,
        instructor: c.instructor,
        level: c.level,
        duration: c.duration,
        price: c.price,
        originalPrice: c.originalPrice,
        rating: c.rating,
        enrolledCount: c.enrolledCount,
        thumbnailTheme: c.thumbnailTheme,
        badge: c.badge,
        tags: c.tags,
        lessonsCount: c._count.lessons,
        isEnrolled: userEnrolledIds.includes(c.id),
      }))
    );
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve courses' });
  }
});

// GET /api/courses/:idOrSlug
courseRouter.get('/:idOrSlug', optionalAuthenticate, async (req, res): Promise<void> => {
  try {
    const { idOrSlug } = req.params;

    const course = await prisma.course.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        lessons: {
          orderBy: [{ chapterNumber: 'asc' }, { lessonNumber: 'asc' }],
        },
      },
    });

    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    let isEnrolled = false;
    let completedLessons: string[] = [];

    if (req.user) {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId: req.user.userId, courseId: course.id },
        },
      });
      if (enrollment) {
        isEnrolled = true;
        completedLessons = enrollment.completedLessons;
      }
    }

    res.json({
      ...course,
      isEnrolled,
      completedLessons,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve course details' });
  }
});

// POST /api/courses/:id/enroll
courseRouter.post('/:id/enroll', authenticate, async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_courseId: { userId, courseId: id },
      },
      update: {},
      create: {
        userId,
        courseId: id,
      },
    });

    await prisma.course.update({
      where: { id },
      data: { enrolledCount: { increment: 1 } },
    });

    res.json({ success: true, enrollment });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to enroll in course' });
  }
});
