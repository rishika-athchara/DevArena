import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Doubt,
  NotificationItem,
  OrderRecord,
  Role,
  StudentProfile,
  Submission,
  ThemeMode,
  ToastMessage,
} from '../types';
import { DEMO_STUDENT, MOCK_DOUBTS, MOCK_ORDERS } from '../data/mockData';
import { INITIAL_SUBMISSIONS } from '../data/problemsData';
import { apiClient } from '../services/api';

interface AppContextValue {
  isAuthenticated: boolean;
  currentUserRole: Role;
  setCurrentUserRole: (role: Role) => void;
  token: string | null;
  login: (userOrRole?: Role | string, password?: string) => Promise<boolean>;
  logout: () => void;
  student: StudentProfile;
  updateStudent: (updates: Partial<StudentProfile>) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  completedLessons: string[];
  toggleLessonComplete: (lessonId: string) => void;
  bookmarkedProblems: string[];
  toggleBookmark: (problemId: string) => void;
  enrolledCourseIds: string[];
  enrollCourse: (courseId: string, courseTitle: string, price: number) => void;
  submissions: Submission[];
  addSubmission: (sub: Submission) => void;
  solvedProblemIds: string[];
  markProblemSolved: (problemId: string) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  isBrowserFullscreen: boolean;
  doubts: Doubt[];
  addDoubt: (title: string, description: string, topic?: string, relatedProblem?: string) => void;
  addDoubtReply: (doubtId: string, reply: string) => void;
  orders: OrderRecord[];
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LS_KEYS = {
  AUTH: 'cyw_auth',
  ROLE: 'cyw_user_role',
  TOKEN: 'cyw_token',
  THEME: 'cyw_theme',
  LESSONS: 'cyw_completed_lessons',
  BOOKMARKS: 'cyw_bookmarks',
  ENROLLED: 'cyw_enrolled_courses',
  SUBMISSIONS: 'cyw_submissions',
  SOLVED: 'cyw_solved_problems',
  STUDENT: 'cyw_student_profile',
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    readLS<boolean>(LS_KEYS.AUTH, true)
  );
  const [currentUserRole, setCurrentUserRoleState] = useState<Role>(() =>
    readLS<Role>(LS_KEYS.ROLE, 'USER')
  );
  const [token, setToken] = useState<string | null>(() =>
    readLS<string | null>(LS_KEYS.TOKEN, null)
  );
  const [student, setStudent] = useState<StudentProfile>(() =>
    readLS<StudentProfile>(LS_KEYS.STUDENT, DEMO_STUDENT)
  );
  const [theme, setThemeState] = useState<ThemeMode>(() =>
    readLS<ThemeMode>(LS_KEYS.THEME, 'dark')
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    readLS<string[]>(LS_KEYS.LESSONS, ['les-1-1', 'les-1-2', 'les-2-1'])
  );
  const [bookmarkedProblems, setBookmarkedProblems] = useState<string[]>(() =>
    readLS<string[]>(LS_KEYS.BOOKMARKS, ['prob-print-hash', 'prob-1', 'prob-4'])
  );
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>(() =>
    readLS<string[]>(LS_KEYS.ENROLLED, ['klu-y25-java-bootcamp', 'target-leetcode-hard'])
  );
  const [submissions, setSubmissions] = useState<Submission[]>(() =>
    readLS<Submission[]>(LS_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS)
  );
  const [solvedProblemIds, setSolvedProblemIds] = useState<string[]>(() =>
    readLS<string[]>(LS_KEYS.SOLVED, ['prob-1', 'prob-2', 'prob-6', 'prob-8', 'prob-9'])
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: 'Welcome to DevArena!',
      message: 'Your Ultimate Developer Playground — explore 30+ curated problems, Charcoal+Orange IDE, and live contests.',
      type: 'success',
      time: '10m ago',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Weekly Sprint #1 is Live',
      message: 'Join the ongoing contest. Rank updates in real time with penalty tracking.',
      type: 'info',
      time: '1h ago',
      read: false,
    },
  ]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState<boolean>(() =>
    Boolean(document.fullscreenElement)
  );

  useEffect(() => {
    localStorage.setItem(LS_KEYS.AUTH, JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.ROLE, JSON.stringify(currentUserRole));
  }, [currentUserRole]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.TOKEN, JSON.stringify(token));
  }, [token]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.STUDENT, JSON.stringify(student));
  }, [student]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.THEME, JSON.stringify(theme));
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.LESSONS, JSON.stringify(completedLessons));
  }, [completedLessons]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.BOOKMARKS, JSON.stringify(bookmarkedProblems));
  }, [bookmarkedProblems]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.ENROLLED, JSON.stringify(enrolledCourseIds));
  }, [enrolledCourseIds]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.SUBMISSIONS, JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.SOLVED, JSON.stringify(solvedProblemIds));
  }, [solvedProblemIds]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  const showToast = (
    title: string,
    description?: string,
    type: ToastMessage['type'] = 'info'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setCurrentUserRole = (role: Role) => {
    setCurrentUserRoleState(role);
    showToast(`Role Switched to ${role}`, `Now viewing the platform with ${role} privileges.`, 'info');
  };

  const updateStudent = (updates: Partial<StudentProfile>) => {
    setStudent((prev) => ({ ...prev, ...updates }));
  };

  const login = async (userOrRole?: Role | string, password?: string): Promise<boolean> => {
    // If called with role directly (demo / quick switcher)
    if (userOrRole === 'ADMIN' || userOrRole === 'MANAGER' || userOrRole === 'USER') {
      setCurrentUserRoleState(userOrRole as Role);
      setIsAuthenticated(true);
      showToast('Logged In Successfully', `Switched to ${userOrRole} profile.`, 'success');
      return true;
    }

    try {
      const loginPayload = {
        login: userOrRole || 'student@codeyourway.com',
        password: password || 'User@CodeYourWay2026!',
      };
      const res = await apiClient.login(loginPayload);
      if (res.token && res.user) {
        setToken(res.token);
        setCurrentUserRoleState(res.user.role as Role);
        setIsAuthenticated(true);
        if (res.user.profile) {
          updateStudent({
            name: res.user.profile.fullName || res.user.username,
            username: res.user.username,
            email: res.user.email,
            rating: res.user.profile.rating || 1500,
          });
        }
        showToast('Welcome back!', `Logged in as ${res.user.username} (${res.user.role}).`, 'success');
        return true;
      }
    } catch {
      // Fallback: accept login locally
      setIsAuthenticated(true);
      showToast('Welcome to DevArena!', 'Logged in in demo session.', 'success');
      return true;
    }
    return true;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setToken(null);
    showToast('Signed Out', 'You have been safely logged out of DevArena.', 'info');
  };

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(`Switched to ${next === 'dark' ? 'Dark Charcoal' : 'Light'} Mode`, undefined, 'info');
      return next;
    });
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
  };

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const exists = prev.includes(lessonId);
      const next = exists ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
      showToast(
        exists ? 'Lesson marked incomplete' : 'Lesson completed! (+10 XP)',
        undefined,
        exists ? 'info' : 'success'
      );
      return next;
    });
  };

  const toggleBookmark = (problemId: string) => {
    setBookmarkedProblems((prev) => {
      const exists = prev.includes(problemId);
      const next = exists ? prev.filter((id) => id !== problemId) : [...prev, problemId];
      showToast(
        exists ? 'Removed from Bookmarks' : 'Problem Bookmarked',
        undefined,
        exists ? 'info' : 'success'
      );
      return next;
    });
  };

  const enrollCourse = (courseId: string, courseTitle: string) => {
    if (enrolledCourseIds.includes(courseId)) return;
    setEnrolledCourseIds((prev) => [...prev, courseId]);
    showToast('Enrolled in Course!', `${courseTitle} is now accessible in My Courses.`, 'success');
  };

  const addSubmission = (sub: Submission) => {
    setSubmissions((prev) => [sub, ...prev]);
    if (sub.verdict === 'Accepted') {
      markProblemSolved(sub.problemId);
    }
  };

  const markProblemSolved = (problemId: string) => {
    setSolvedProblemIds((prev) => {
      if (prev.includes(problemId)) return prev;
      setStudent((s) => ({
        ...s,
        problemsSolved: s.problemsSolved + 1,
        rating: s.rating + 5,
        maxRating: Math.max(s.maxRating, s.rating + 5),
      }));
      return [...prev, problemId];
    });
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const [doubts, setDoubts] = useState<Doubt[]>(MOCK_DOUBTS);
  const [orders] = useState<OrderRecord[]>(MOCK_ORDERS);

  const addDoubt = (title: string, description: string, topic?: string, relatedProblem?: string) => {
    const newDoubt: Doubt = {
      id: `dbt-${Date.now()}`,
      title,
      question: description,
      description,
      topic: topic || 'General Algorithm',
      problemTitle: relatedProblem || 'General Algorithm',
      studentName: student.name,
      studentId: student.studentId,
      askedAt: 'Just now',
      status: 'Open',
      replies: [],
    };
    setDoubts((prev) => [newDoubt, ...prev]);
    showToast('Doubt Submitted', 'Our TAs and peers will respond shortly.', 'success');
  };

  const addDoubtReply = (doubtId: string, reply: string) => {
    setDoubts((prev) =>
      prev.map((d) =>
        d.id === doubtId
          ? {
              ...d,
              replies: [
                ...d.replies,
                {
                  id: `rep-${Date.now()}`,
                  author: student.name,
                  role: currentUserRole,
                  reply,
                  repliedAt: 'Just now',
                },
              ],
            }
          : d
      )
    );
    showToast('Reply Added', 'Your contribution has been posted.', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        currentUserRole,
        setCurrentUserRole,
        token,
        login,
        logout,
        student,
        updateStudent,
        theme,
        toggleTheme,
        setTheme,
        completedLessons,
        toggleLessonComplete,
        bookmarkedProblems,
        toggleBookmark,
        enrolledCourseIds,
        enrollCourse,
        submissions,
        addSubmission,
        solvedProblemIds,
        markProblemSolved,
        notifications,
        markNotificationRead,
        clearNotifications,
        toasts,
        showToast,
        dismissToast,
        isBrowserFullscreen,
        doubts,
        addDoubt,
        addDoubtReply,
        orders,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
