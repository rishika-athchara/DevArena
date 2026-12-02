import { Role } from '../types';

const API_BASE = '/api';

export const apiClient = {
  // Auth
  async register(data: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Registration failed' }));
      throw new Error(err.error || 'Registration failed');
    }
    return res.json();
  },

  async login(data: any) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(err.error || 'Login failed');
    }
    return res.json();
  },

  async getMe(token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/auth/me`, { headers });
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
  },

  async switchRole(targetRole: Role, token?: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/auth/switch-role`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ targetRole }),
    });
    if (!res.ok) throw new Error('Failed to switch role');
    return res.json();
  },

  // Compiler / Execution
  async runCode(payload: {
    code: string;
    language: string;
    problemId?: string;
    customInput?: string;
    sampleTestCases?: any[];
  }, token?: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/compiler/run`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Run execution failed' }));
      throw new Error(err.error || 'Run execution failed');
    }
    return res.json();
  },

  async submitCode(payload: {
    code: string;
    language: string;
    problemId: string;
    contestId?: string;
  }, token?: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/compiler/submit`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Submission failed' }));
      throw new Error(err.error || 'Submission failed');
    }
    return res.json();
  },

  // Problems
  async getProblems(params?: Record<string, string>, token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const query = params ? new URLSearchParams(params).toString() : '';
    const res = await fetch(`${API_BASE}/problems?${query}`, { headers });
    if (!res.ok) throw new Error('Failed to fetch problems');
    return res.json();
  },

  async getProblem(slug: string, token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/problems/${slug}`, { headers });
    if (!res.ok) throw new Error('Failed to fetch problem details');
    return res.json();
  },

  // Contests
  async getContests(token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/contests`, { headers });
    if (!res.ok) throw new Error('Failed to fetch contests');
    return res.json();
  },

  async getContest(idOrSlug: string, token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/contests/${idOrSlug}`, { headers });
    if (!res.ok) throw new Error('Failed to fetch contest details');
    return res.json();
  },

  async registerContest(contestId: string, token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/contests/${contestId}/register`, {
      method: 'POST',
      headers,
    });
    if (!res.ok) throw new Error('Failed to register for contest');
    return res.json();
  },

  // Contest Aggregator Methods
  async getAggregatedContests(
    params?: { tab?: string; platform?: string; search?: string; date?: string },
    token?: string
  ) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const query = new URLSearchParams();
    if (params?.tab) query.append('tab', params.tab);
    if (params?.platform && params.platform !== 'ALL') query.append('platform', params.platform);
    if (params?.search) query.append('search', params.search);
    if (params?.date) query.append('date', params.date);

    const res = await fetch(`${API_BASE}/contests/aggregated?${query.toString()}`, { headers });
    if (!res.ok) throw new Error('Failed to fetch aggregated contests');
    return res.json();
  },

  async refreshContests(token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/contests/refresh`, {
      method: 'POST',
      headers,
    });
    if (!res.ok) throw new Error('Failed to refresh contest aggregator');
    return res.json();
  },

  async getContestSyncStatus() {
    const res = await fetch(`${API_BASE}/contests/sync-status`);
    if (!res.ok) throw new Error('Failed to fetch sync status');
    return res.json();
  },

  async toggleContestReminder(contestId: string, minutesBefore: number = 60, token?: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/contests/${contestId}/remind`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ minutesBefore }),
    });
    if (!res.ok) throw new Error('Failed to update contest reminder');
    return res.json();
  },

  async addManualContest(data: any, token?: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/contests/manual`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add manual contest');
    return res.json();
  },

  // Admin / Manager Analytics
  async getAdminAnalytics(token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/admin/analytics`, { headers });
    if (!res.ok) throw new Error('Failed to fetch admin analytics');
    return res.json();
  },

  async getAdminUsers(token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/admin/users`, { headers });
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },

  async getSystemHealth(token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/admin/system-health`, { headers });
    if (!res.ok) throw new Error('Failed to fetch system health');
    return res.json();
  },

  async getManagerStats(token?: string) {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/manager/stats`, { headers });
    if (!res.ok) throw new Error('Failed to fetch manager metrics');
    return res.json();
  },
};

export const api = apiClient;

