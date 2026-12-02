export type Role = 'USER' | 'MANAGER' | 'ADMIN';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Verdict =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Compilation Error'
  | 'Runtime Error'
  | 'Time Limit Exceeded'
  | 'Memory Limit Exceeded'
  | 'Pending';
export type Language = 'java' | 'python' | 'c' | 'cpp' | 'javascript';
export type ContestStatus = 'Upcoming' | 'Live' | 'Ended';
export type ContestType = 'Practice' | 'Weekly' | 'Monthly' | 'University' | 'Hiring Challenge' | 'Rated' | 'Mock Assessment';
export type ThemeMode = 'dark' | 'light';

export interface UserAccount {
  id: string;
  email: string;
  username: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface StudentProfile {
  name: string;
  studentId: string;
  username: string;
  email: string;
  college: string;
  branch: string;
  year: string;
  course: string;
  preferredLanguage: string;
  avatarUrl: string;
  rating: number;
  maxRating: number;
  problemsSolved: number;
  totalSubmissions: number;
  accuracy: number;
  currentStreak: number;
  longestStreak: number;
  contestsParticipated: number;
  rank: number;
  ratingHistory: { date: string; rating: number; contest: string }[];
  recentActivity: {
    id: string;
    type: 'solve' | 'contest' | 'lesson' | 'doubt';
    title: string;
    timestamp: string;
    detail: string;
  }[];
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
  isSample?: boolean;
  isHidden?: boolean;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface Problem {
  id: string;
  number: number;
  title: string;
  slug: string;
  company: string;
  score: number;
  submissionsCount: number;
  acceptedCount?: number;
  acceptanceRate: number;
  difficulty: Difficulty;
  categories?: string[];
  tags: string[];
  statement: string;
  prohibitedKeywords: string[];
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: ProblemExample[];
  testCases: TestCase[];
  starterCode: Record<string, string>;
  editorialHint?: string;
  isSolved?: boolean;
  isBookmarked?: boolean;
  companies?: string[];
  description?: string;
  sampleTestCases?: TestCase[];
  hiddenTestCases?: TestCase[];
}

export interface Submission {
  id: string;
  problemId: string;
  problemTitle: string;
  problemSlug?: string;
  contestId?: string;
  username?: string;
  language: Language;
  verdict: Verdict;
  runtime: string;
  memory: string;
  score: number;
  submittedAt: string;
  code: string;
  passedCases: number;
  totalCases: number;
  errorMessage?: string;
}

export interface Contest {
  id: string;
  number: number;
  name: string;
  slug?: string;
  courseId?: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  type?: ContestType;
  status: ContestStatus;
  participantsCount: number;
  description: string;
  rules: string[];
  instructions: string[];
  notices: string[];
  problemIds: string[];
  isRegistered?: boolean;
  platformName?: string;
  contestUrl?: string;
}

export type PlatformName =
  | 'Codeforces'
  | 'CodeChef'
  | 'LeetCode'
  | 'AtCoder'
  | 'HackerEarth'
  | 'HackerRank'
  | 'GeeksforGeeks'
  | 'DevArena';

export interface AggregatedContest {
  id: string;
  externalContestId: string;
  name: string;
  platform: PlatformName;
  platformLogo: string;
  url: string;
  startTime: string;
  endTime: string;
  durationSeconds: number;
  durationFormatted: string;
  status: 'UPCOMING' | 'LIVE' | 'ENDED';
  source: 'OFFICIAL_API' | 'AUTHORIZED_FEED' | 'SYSTEM' | 'MANUAL';
  description?: string;
  lastSyncedAt: string;
  isRegistered?: boolean;
  isReminded?: boolean;
}

export interface PlatformSyncInfo {
  platform: PlatformName;
  status: 'SUCCESS' | 'PARTIAL' | 'ERROR';
  contestCount: number;
  message?: string;
  lastSyncedAt: string;
}

export interface ContestAggregatorResponse {
  contests: AggregatedContest[];
  lastSyncTime: string;
  platforms: Record<string, PlatformSyncInfo>;
  isSyncing: boolean;
  registeredIds?: string[];
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  username: string;
  name: string;
  college: string;
  score: number;
  solved: number;
  totalProblems?: number;
  finishTime: string;
  rating: number;
  streak?: number;
}

export interface DiscussionPost {
  id: string;
  title: string;
  category: string;
  content: string;
  author: string;
  authorRole: Role;
  authorRating?: number;
  upvotes: number;
  commentsCount: number;
  createdAt: string;
  isPinned?: boolean;
  tags?: string[];
  comments?: Array<{
    id: string;
    author: string;
    authorRole: Role;
    content: string;
    createdAt: string;
  }>;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  instructor: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  thumbnailGradient: string;
  badge: string;
  rating: number;
  enrolledCount: number;
  duration: string;
  level: string;
  isEnrolled: boolean;
  chaptersCount: number;
  lessonsCount: number;
  tags: string[];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  type: 'video' | 'reading' | 'problem';
  videoTitle?: string;
  pdfName?: string;
  problemId?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning';
  time: string;
  read: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface PracticeSheet {
  id: string;
  title: string;
  author: string;
  description: string;
  totalProblems: number;
  solvedCount: number;
  badge: string;
  problemIds: string[];
}

export interface AttendanceRecord {
  id: string;
  courseId?: string;
  course?: string;
  courseName?: string;
  date: string;
  status: 'Present' | 'Absent' | 'Excused' | 'Late';
  sessionTopic?: string;
  sessionTitle?: string;
  duration?: string;
}

export interface BlogPost {
  id: string;
  slug?: string;
  title: string;
  category?: string;
  summary?: string;
  excerpt?: string;
  content: string;
  author: string;
  authorRole: string;
  authorAvatar?: string;
  coverImage?: string;
  coverGradient?: string;
  publishedAt: string;
  tags?: string[];
  readTime?: string;
  readTimeMinutes?: number;
  clapsCount?: number;
  likes?: number;
}

export interface Doubt {
  id: string;
  title: string;
  question?: string;
  description?: string;
  topic?: string;
  problemTitle?: string;
  problemId?: string;
  relatedProblem?: string;
  studentName?: string;
  studentId?: string;
  askedAt?: string;
  createdAt?: string;
  status: 'Open' | 'Resolved';
  replies: Array<{
    id: string;
    author: string;
    role: string;
    reply?: string;
    message?: string;
    repliedAt?: string;
    timestamp?: string;
  }>;
}

export interface OrderRecord {
  id: string;
  orderNumber?: string;
  courseId?: string;
  courseTitle?: string;
  itemTitle?: string;
  amount: number;
  date: string;
  status: 'Success' | 'Pending' | 'Failed' | 'Free Enrollment' | 'Completed';
  paymentMethod: string;
}
