import { PrismaClient, Role, Difficulty, Verdict, ContestStatus, ContestType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting CodeYourWay database seeding...');

  // 1. Create Initial Users
  const adminPassword = await bcrypt.hash('Admin@CodeYourWay2026!', 10);
  const managerPassword = await bcrypt.hash('Manager@CodeYourWay2026!', 10);
  const userPassword = await bcrypt.hash('User@CodeYourWay2026!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@codeyourway.com' },
    update: {},
    create: {
      email: 'admin@codeyourway.com',
      username: 'admin_cyw',
      passwordHash: adminPassword,
      role: Role.ADMIN,
      profile: {
        create: {
          fullName: 'CodeYourWay Administrator',
          college: 'CodeYourWay HQ',
          branch: 'Core Platform Engineering',
          bio: 'Platform architect and system administrator.',
          rating: 2400,
          maxRating: 2400,
          globalRank: 1,
        },
      },
      streak: {
        create: {
          currentStreak: 45,
          longestStreak: 45,
        },
      },
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@codeyourway.com' },
    update: {},
    create: {
      email: 'manager@codeyourway.com',
      username: 'manager_cyw',
      passwordHash: managerPassword,
      role: Role.MANAGER,
      profile: {
        create: {
          fullName: 'Lead Problem Curator',
          college: 'Department of Computer Science',
          branch: 'Algorithms & Content Management',
          bio: 'Curating DSA questions and moderating weekly challenges.',
          rating: 2150,
          maxRating: 2200,
          globalRank: 5,
        },
      },
      streak: {
        create: {
          currentStreak: 28,
          longestStreak: 35,
        },
      },
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@codeyourway.com' },
    update: {},
    create: {
      email: 'student@codeyourway.com',
      username: '2500030667-rishika',
      passwordHash: userPassword,
      role: Role.USER,
      profile: {
        create: {
          fullName: 'Rishika',
          college: 'KL University',
          branch: 'Computer Science & Engineering',
          graduationYear: 2026,
          preferredLanguage: 'java',
          bio: 'Competitive programmer aspiring SDE.',
          rating: 1742,
          maxRating: 1815,
          globalRank: 42,
          problemsSolved: 148,
          totalSubmissions: 214,
          acceptedSubmissions: 168,
          acceptanceRate: 78.5,
        },
      },
      streak: {
        create: {
          currentStreak: 14,
          longestStreak: 32,
        },
      },
    },
  });

  console.log(`✅ Users created: Admin (${admin.username}), Manager (${manager.username}), User (${student.username})`);

  // 2. Categories
  const categoryNames = [
    'Arrays', 'Strings', 'Mathematics', 'Binary Search', 'Sorting', 'Recursion',
    'Dynamic Programming', 'Greedy Algorithms', 'Linked Lists', 'Stacks', 'Queues',
    'Trees', 'Graphs', 'Hashing', 'Heaps', 'Backtracking', 'Bit Manipulation',
    'SQL', 'Database', 'Operating Systems', 'Computer Networks'
  ];

  for (const name of categoryNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await prisma.problemCategory.upsert({
      where: { slug },
      update: {},
      create: { name, slug, description: `Problems focusing on ${name}` },
    });
  }
  console.log(`✅ ${categoryNames.length} Problem categories created.`);

  // 3. Languages
  const languages = [
    { name: 'Java', slug: 'java', version: 'OpenJDK 21', monacoKey: 'java', judge0Id: 91, defaultCode: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write solution here\n    }\n}` },
    { name: 'Python 3', slug: 'python', version: 'Python 3.12', monacoKey: 'python', judge0Id: 92, defaultCode: `import sys\n\ndef solve():\n    # Write solution here\n    pass\n\nif __name__ == "__main__":\n    solve()` },
    { name: 'C++ 20', slug: 'cpp', version: 'GCC 13 (C++20)', monacoKey: 'cpp', judge0Id: 76, defaultCode: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write solution here\n    return 0;\n}` },
    { name: 'C', slug: 'c', version: 'GCC 13 (C11)', monacoKey: 'c', judge0Id: 75, defaultCode: `#include <stdio.h>\n\nint main() {\n    // Write solution here\n    return 0;\n}` },
    { name: 'JavaScript', slug: 'javascript', version: 'Node.js 20', monacoKey: 'javascript', judge0Id: 93, defaultCode: `const fs = require('fs');\n\nfunction solve() {\n    const input = fs.readFileSync(0, 'utf-8').trim();\n    // Write solution here\n}\nsolve();` },
  ];

  for (const lang of languages) {
    await prisma.programmingLanguage.upsert({
      where: { slug: lang.slug },
      update: lang,
      create: lang,
    });
  }
  console.log(`✅ ${languages.length} Programming languages registered.`);

  // 4. Sample Core Problems
  const problem1 = await prisma.problem.upsert({
    where: { slug: 'print-hash-of-string' },
    update: {},
    create: {
      problemNumber: 1,
      slug: 'print-hash-of-string',
      title: 'Print Hash Of String',
      difficulty: Difficulty.EASY,
      score: 15,
      statement: 'Given a string S of length N consisting of lower case alphabets. We define a formula to compute hash of string using two numbers B call it base and M call it modulo in this way: hash(S) = (S[N-1] * B^0 + S[N-2] * B^1 + S[N-3] * B^2 + ... + S[0] * B^(N-1)) % M, where S[i] represents ASCII value of character at ith position in string S and B^i represents B raised to the power i with Modulo Arithmetic. Given S, B and M, compute and print the hash of given string S.',
      inputFormat: 'First line defines integer T - Number of test cases. Each test case consists of three lines of input containing S, B, and M one per line.',
      outputFormat: 'For each test case, print a separate line of output containing a single integral value which is hash of the given string.',
      constraints: '1 <= T <= 100\n1 <= len(S) <= 10^5\n26 <= B <= 1024\n2 <= M <= 2 * 10^9\nM is guaranteed to be a prime number',
      editorial: 'Compute rolling polynomial hash iteratively: h = (h * B + ASCII(ch)) % M. Use 64-bit integers to prevent overflow.',
      companyTags: ['Amazon', 'Google', 'CodeYourWay'],
      prohibitedKeywords: [],
      submissionsCount: 1850,
      acceptedCount: 1378,
      testCases: {
        create: [
          {
            input: '3\nbeingzero\n31\n1000000007\nbringzero\n31\n1000000007\nabc\n31\n1000000007',
            expectedOutput: '531040209\n927351412\n96354',
            explanation: 'Matches polynomial rolling hash values mod 10^9+7.',
            isSample: true,
            isHidden: false,
            orderIndex: 1,
          },
          {
            input: '1\na\n31\n1000000007',
            expectedOutput: '97',
            isSample: false,
            isHidden: true,
            orderIndex: 2,
          },
          {
            input: '2\ncodeyourway\n53\n999999937\nplatform\n53\n999999937',
            expectedOutput: '861783321\n719002134',
            isSample: false,
            isHidden: true,
            orderIndex: 3,
          },
        ],
      },
    },
  });

  const problem2 = await prisma.problem.upsert({
    where: { slug: 'sum-of-two-numbers' },
    update: {},
    create: {
      problemNumber: 2,
      slug: 'sum-of-two-numbers',
      title: 'Sum of Two Numbers',
      difficulty: Difficulty.EASY,
      score: 50,
      statement: 'Given two 64-bit signed integers A and B, compute and print their sum A + B. Beware of 32-bit overflow when A and B reach 10^12.',
      inputFormat: 'A single line containing two space-separated integers A and B.',
      outputFormat: 'Print a single integer representing A + B.',
      constraints: '-10^12 <= A, B <= 10^12',
      editorial: 'Use 64-bit integers (long in Java, long long in C++) to prevent 32-bit integer overflow.',
      companyTags: ['TCS', 'Infosys'],
      prohibitedKeywords: ['eval', 'exec'],
      submissionsCount: 2340,
      acceptedCount: 2162,
      testCases: {
        create: [
          {
            input: '10 25',
            expectedOutput: '35',
            isSample: true,
            isHidden: false,
            orderIndex: 1,
          },
          {
            input: '1000000000000 500000000000',
            expectedOutput: '1500000000000',
            isSample: true,
            isHidden: false,
            orderIndex: 2,
          },
          {
            input: '-42 17',
            expectedOutput: '-25',
            isSample: false,
            isHidden: true,
            orderIndex: 3,
          },
        ],
      },
    },
  });

  // 5. Contests
  const contest1 = await prisma.contest.upsert({
    where: { slug: 'codeyourway-weekly-sprint-1' },
    update: {},
    create: {
      title: 'CodeYourWay Weekly Sprint #1',
      slug: 'codeyourway-weekly-sprint-1',
      description: 'Weekly speed challenge with 4 algorithmic problems. Rated for all coders!',
      rules: [
        'Individual participation only.',
        'Standard penalty calculation (time to solve + 10 mins per failed attempt).',
        'Plagiarism check will be executed post contest.',
      ],
      instructions: [
        'Ensure standard I/O template is used.',
        'Hidden test cases will be validated upon submission.',
      ],
      notices: ['Top 10 finishers earn the Elite Sprint badge!'],
      type: ContestType.WEEKLY,
      status: ContestStatus.LIVE,
      startTime: new Date(Date.now() - 30 * 60 * 1000), // started 30 mins ago
      endTime: new Date(Date.now() + 90 * 60 * 1000),   // ends in 90 mins
      durationMinutes: 120,
      contestProblems: {
        create: [
          { problemId: problem1.id, points: 100, orderIndex: 1 },
          { problemId: problem2.id, points: 150, orderIndex: 2 },
        ],
      },
    },
  });

  // 6. Announcements
  await prisma.announcement.createMany({
    data: [
      {
        title: 'Welcome to CodeYourWay Platform 2.0',
        content: 'Experience our brand new Charcoal + Orange interface, Neon PostgreSQL persistent architecture, and high-performance multi-language execution engine!',
        authorName: 'CodeYourWay Team',
        priority: 'high',
      },
      {
        title: 'Weekly Contest #1 is now LIVE!',
        content: 'Compete right now in the live weekly challenge. Rankings are actively calculating with real-time verdicts.',
        authorName: 'Contest Admin',
        priority: 'normal',
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
