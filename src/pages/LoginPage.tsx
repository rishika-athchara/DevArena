import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  Shield,
  ShieldAlert,
  User,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import { DevArenaLogo } from '../components/DevArenaLogo';

type AuthMode = 'LOGIN' | 'REGISTER';

export const LoginPage: React.FC = () => {
  const { login, setCurrentUserRole, showToast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [authMode, setAuthMode] = useState<AuthMode>(() =>
    searchParams.get('mode') === 'register' ? 'REGISTER' : 'LOGIN'
  );

  useEffect(() => {
    if (searchParams.get('mode') === 'register') {
      setAuthMode('REGISTER');
    }
  }, [searchParams]);

  const [selectedRole, setSelectedRole] = useState<Role>('USER');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('2500030667-rishika');
  const [loginPassword, setLoginPassword] = useState('DevArena@2026');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Registration form state
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regCollege, setRegCollege] = useState('K L University');
  const [regBranch, setRegBranch] = useState('Computer Science & Engineering');
  const [regGradYear, setRegGradYear] = useState('2026');

  // Fill quick demo credentials
  const fillDemoCredentials = (role: Role) => {
    setSelectedRole(role);
    setError('');
    if (role === 'ADMIN') {
      setLoginIdentifier('admin@devarena.dev');
      setLoginPassword('Admin@123');
    } else if (role === 'MANAGER') {
      setLoginIdentifier('manager@devarena.dev');
      setLoginPassword('Manager@123');
    } else {
      setLoginIdentifier('2500030667-rishika');
      setLoginPassword('DevArena@2026');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      setError('Please provide your credentials.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      await login(loginIdentifier.trim(), loginPassword.trim());
      setCurrentUserRole(selectedRole);

      // Route based on role
      if (selectedRole === 'ADMIN') {
        navigate('/admin');
      } else if (selectedRole === 'MANAGER') {
        navigate('/manager');
      } else {
        navigate('/');
      }
    } catch {
      setError('Invalid credentials. Please verify your role and password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName || !regEmail || !regUsername || !regPassword) {
      setError('Please fill out all required fields.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      // Create user session and set user profile
      await login(regUsername, regPassword);
      setCurrentUserRole('USER');
      showToast('Registration Successful!', 'Your developer profile is active on DevArena.', 'success');
      navigate('/');
    } catch {
      setError('Registration failed. Please try a different username or email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl border border-[#414141] bg-[#252525] shadow-2xl overflow-hidden">
        {/* Left Branding Hero Panel */}
        <div className="bg-gradient-to-br from-[#1E1E1E] via-[#252525] to-[#FF8C32]/15 p-8 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#414141]">
          <div>
            {/* DevArena Logo */}
            <div className="mb-6">
              <DevArenaLogo
                variant="dark"
                size="lg"
                showWordmark
                showTagline
                tagline="Your Ultimate Developer Playground."
              />
            </div>

            <div className="inline-block px-3 py-1 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider mb-3">
              Compete. Code. Conquer.
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
              Your Ultimate Developer Playground & Coding Arena
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
              Powered by Neon PostgreSQL, sub-second multi-language sandbox compiler, real-time weekly contests, and role-based access for students, contest managers, and administrators.
            </p>
          </div>

          {/* Quick Role Badges Info */}
          <div className="mt-8 space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#303030] border border-[#414141] flex items-center gap-3">
              <User className="w-4 h-4 text-[#FF8C32] shrink-0" />
              <div>
                <span className="font-semibold text-white">User Portal:</span> Solve problems, join contests, track streaks.
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#303030] border border-[#414141] flex items-center gap-3">
              <Shield className="w-4 h-4 text-blue-400 shrink-0" />
              <div>
                <span className="font-semibold text-white">Manager Portal:</span> Author problems, manage test cases, organize contests.
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#303030] border border-[#414141] flex items-center gap-3">
              <ShieldAlert className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <span className="font-semibold text-white">Admin Console:</span> User role governance, Neon DB metrics, platform health.
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 flex flex-col justify-center bg-[#252525]">
          {/* Header Switcher: Login vs Register */}
          <div className="flex items-center justify-between border-b border-[#414141] pb-4 mb-6">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('LOGIN');
                  setError('');
                }}
                className={`text-sm font-bold pb-1 transition border-b-2 ${
                  authMode === 'LOGIN'
                    ? 'border-[#FF8C32] text-white'
                    : 'border-transparent text-[#B8B8B8] hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('REGISTER');
                  setError('');
                }}
                className={`text-sm font-bold pb-1 transition border-b-2 ${
                  authMode === 'REGISTER'
                    ? 'border-[#FF8C32] text-white'
                    : 'border-transparent text-[#B8B8B8] hover:text-white'
                }`}
              >
                Register Student
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/50 bg-red-950/40 px-3.5 py-2.5 text-xs font-medium text-red-200">
              {error}
            </div>
          )}

          {authMode === 'LOGIN' ? (
            <div>
              {/* Three distinct role selector tabs */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-[#B8B8B8] mb-2">
                  Select Account Role to Sign In:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('USER')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                      selectedRole === 'USER'
                        ? 'bg-[#FF8C32] text-black border-[#FF8C32] shadow-sm'
                        : 'bg-[#303030] text-[#B8B8B8] border-[#414141] hover:text-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    User
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('MANAGER')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                      selectedRole === 'MANAGER'
                        ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                        : 'bg-[#303030] text-[#B8B8B8] border-[#414141] hover:text-white'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Manager
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('ADMIN')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                      selectedRole === 'ADMIN'
                        ? 'bg-purple-600 text-white border-purple-500 shadow-sm'
                        : 'bg-[#303030] text-[#B8B8B8] border-[#414141] hover:text-white'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Admin
                  </button>
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#B8B8B8] mb-1.5">
                    {selectedRole === 'USER'
                      ? 'Student ID / Email / Username'
                      : selectedRole === 'MANAGER'
                      ? 'Manager Email or ID'
                      : 'Admin Root Email'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#B8B8B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#414141] bg-[#1E1E1E] text-sm text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                      placeholder="e.g. 2500030667-rishika"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#B8B8B8] mb-1.5">
                    Password / Secret Key
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#B8B8B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#414141] bg-[#1E1E1E] text-sm text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#303030] border border-[#414141] text-[11px] text-[#B8B8B8] flex items-center justify-between">
                  <span>Demo Mode active:</span>
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials(selectedRole)}
                    className="text-[#FF8C32] font-semibold hover:underline"
                  >
                    Prefill {selectedRole} credentials
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF8C32] to-[#FF6B00] text-black font-extrabold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 cursor-pointer"
                >
                  {isLoading ? 'Authenticating...' : `Enter as ${selectedRole}`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            /* Registration Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#B8B8B8] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="e.g. Rishika Reddy"
                  className="w-full px-3 py-2 rounded-xl border border-[#414141] bg-[#1E1E1E] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#B8B8B8] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="rishika@klu.ac.in"
                    className="w-full px-3 py-2 rounded-xl border border-[#414141] bg-[#1E1E1E] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#B8B8B8] mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="rishika_dev"
                    className="w-full px-3 py-2 rounded-xl border border-[#414141] bg-[#1E1E1E] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B8B8B8] mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create secure password"
                  className="w-full px-3 py-2 rounded-xl border border-[#414141] bg-[#1E1E1E] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#B8B8B8] mb-1">College</label>
                  <input
                    type="text"
                    value={regCollege}
                    onChange={(e) => setRegCollege(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#414141] bg-[#1E1E1E] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#B8B8B8] mb-1">Branch</label>
                  <input
                    type="text"
                    value={regBranch}
                    onChange={(e) => setRegBranch(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#414141] bg-[#1E1E1E] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B8B8B8] mb-1">Graduation Year</label>
                <input
                  type="text"
                  value={regGradYear}
                  onChange={(e) => setRegGradYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#414141] bg-[#1E1E1E] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF8C32] to-[#FF6B00] text-black font-extrabold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20"
              >
                {isLoading ? 'Creating Account...' : 'Complete Registration'}
                <UserPlus className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
