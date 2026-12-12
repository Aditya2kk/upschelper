import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Shield,
  Server,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PublicNavbar } from '../components/PublicNavbar';
import { EditorialMotionBackdrop } from '../components/EditorialMotionBackdrop';
import { AnimatedPageTurner } from '../components/AnimatedPageTurner';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingSeconds, setLoadingSeconds] = useState(0);
  const [selectedRoleTab, setSelectedRoleTab] = useState<'ASPIRANT' | 'ADMIN'>('ASPIRANT');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Pre-warm backend immediately when user arrives on login page
  useEffect(() => {
    api.get('/auth/health').catch(() => {});
  }, []);

  // Timer to surface free-tier cold-start progress clearly
  useEffect(() => {
    if (isLoading) {
      setLoadingSeconds(0);
      timerRef.current = setInterval(() => {
        setLoadingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setLoadingSeconds(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email: trimmedEmail,
        password,
        portal: selectedRoleTab,
      });

      if (res.data.success) {
        const { accessToken, refreshToken, user } = res.data.data;

        if (selectedRoleTab === 'ADMIN' && user.role !== 'ADMIN') {
          // Defense-in-depth: revoke issued token and refuse Admin portal access for non-ADMIN accounts
          api
            .post(
              '/auth/logout',
              refreshToken ? { refreshToken } : undefined,
              accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined
            )
            .catch(() => {});
          setError(
            'Access denied. This account is an Aspirant (USER) account and does not have Administrator privileges. Switch to the Aspirant tab to sign in.'
          );
          return;
        }

        setAuth(user, accessToken, refreshToken);

        if (selectedRoleTab === 'ADMIN' && user.role === 'ADMIN') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err: unknown) {
      const apiErr = (typeof err === 'object' && err !== null ? err : {}) as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (!apiErr.response) {
        setError('Server is waking up or unreachable (free-tier cold start can take ~1–2 minutes). Please wait a moment and try again.');
      } else if ((apiErr.response.status ?? 0) >= 500) {
        setError(apiErr.response.data?.message || 'Server is temporarily unavailable (it may still be starting up). Please try again shortly.');
      } else {
        setError(apiErr.response.data?.message || 'Invalid email or password. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isAdmin = selectedRoleTab === 'ADMIN';
  const accent = isAdmin ? 'forest' : 'cobalt';

  return (
    <div className="min-h-screen bg-[#FBFBF8] text-[#18181B] flex flex-col relative selection:bg-[#1E3A8A] selection:text-white">
      <EditorialMotionBackdrop accent={accent} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-14">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Bespoke 3D Page-Turner Study Book Animation */}
            <motion.div
              initial={{ opacity: 0, x: -22 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex lg:col-span-6 flex-col items-center text-center space-y-6"
            >
              <AnimatedPageTurner
                accent={accent}
                badgeText={isAdmin ? 'ADMIN CONSOLE' : 'ASPIRANT PORTAL'}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedRoleTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-2 max-w-sm pt-2"
                >
                  <h1 className="font-serif font-bold text-3xl leading-tight text-[#18181B]">
                    {isAdmin ? (
                      <>
                        Administrator <span className="italic text-[#14532D]">Sign In</span>
                      </>
                    ) : (
                      <>
                        Welcome back to your <span className="italic text-[#1E3A8A]">study desk</span>.
                      </>
                    )}
                  </h1>
                  <p className="text-sm text-[#52525B] leading-relaxed">
                    {isAdmin
                      ? 'Use your verified administrator credentials to open the operations console.'
                      : 'Sign in with your account to enter your private UPSC NewsHub workspace.'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Right Tactile Swiss-Editorial Login Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex items-center justify-center"
            >
              <div className="w-full max-w-md bg-white rounded-2xl border-2 border-[#18181B] shadow-[9px_9px_0px_#18181B] p-7 sm:p-9">
                <div className="mb-6">
                  <p
                    className={`font-mono text-[11px] uppercase tracking-[0.16em] font-bold mb-1 ${
                      isAdmin ? 'text-[#14532D]' : 'text-[#EA580C]'
                    }`}
                  >
                    {isAdmin ? 'Admin Access' : 'Member Entrance'}
                  </p>
                  <h2 className="font-serif font-bold text-3xl text-[#18181B]">Login</h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    Enter your email and password to continue.
                  </p>
                </div>

                {/* Tactile Spring Tab Switcher */}
                <div className="mb-6 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F2EFE8] border-2 border-[#18181B]">
                  {(['ASPIRANT', 'ADMIN'] as const).map((tab) => {
                    const active = selectedRoleTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          setSelectedRoleTab(tab);
                          setError(null);
                        }}
                        className={`relative py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                          active ? 'text-white' : 'text-[#3F3F46] hover:text-[#18181B]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="login-role-pill"
                            className={`absolute inset-0 rounded-lg ${
                              tab === 'ADMIN' ? 'bg-[#14532D]' : 'bg-[#1E3A8A]'
                            }`}
                            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {tab === 'ASPIRANT' ? (
                            <GraduationCap className="w-3.5 h-3.5" />
                          ) : (
                            <Shield className="w-3.5 h-3.5" />
                          )}
                          <span>{tab === 'ASPIRANT' ? 'Aspirant' : 'Admin'}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -8, height: 0 }}
                      className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border-2 border-[#DC2626] text-[#991B1B] text-xs font-semibold flex items-start gap-2 overflow-hidden"
                    >
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#3F3F46] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#71717A] absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={isAdmin ? 'admin@example.com' : 'aspirant@example.com'}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-[#FBFBF8] border-2 border-[#18181B]/25 text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#3F3F46] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl text-sm bg-[#FBFBF8] border-2 border-[#18181B]/25 text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 p-1 text-[#71717A] hover:text-[#18181B] transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isLoading && loadingSeconds >= 2 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 rounded-xl bg-[#F2EFE8] border border-[#18181B]/20 text-xs text-[#3F3F46] space-y-1.5 overflow-hidden"
                      >
                        <div className="flex items-center gap-2 font-bold text-[#18181B]">
                          <Server className="w-3.5 h-3.5 text-[#EA580C] animate-pulse" />
                          <span>
                            {loadingSeconds < 6
                              ? 'Connecting to server...'
                              : loadingSeconds < 20
                              ? 'Waking up cloud instance (free-tier cold start)...'
                              : 'Still starting up — thank you for waiting...'}
                          </span>
                        </div>
                        <div className="w-full bg-[#18181B]/15 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-[#EA580C] h-full rounded-full transition-all duration-1000"
                            style={{ width: `${Math.min(95, loadingSeconds * 4)}%` }}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#18181B] transition-all disabled:opacity-70 mt-2 ${
                      isAdmin
                        ? 'bg-[#14532D] hover:bg-[#114425]'
                        : 'bg-[#1E3A8A] hover:bg-[#172E6E]'
                    }`}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>
                          {loadingSeconds < 3
                            ? 'Signing in...'
                            : `Connecting (${loadingSeconds}s)...`}
                        </span>
                      </div>
                    ) : (
                      <>
                        <span>{isAdmin ? 'Login to Admin Console' : 'Login'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 text-center pt-5 border-t border-[#18181B]/12">
                  <p className="text-xs text-[#52525B]">
                    New here?{' '}
                    <Link to="/register" className="font-bold text-[#1E3A8A] hover:text-[#EA580C] underline underline-offset-2">
                      Create an Account
                    </Link>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
