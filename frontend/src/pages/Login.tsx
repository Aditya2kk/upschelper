import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Shield,
  Server,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { BrandMark } from '../components/BrandMark';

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

  // Timer to surface Render free-tier cold-start progress clearly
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
      });

      if (res.data.success) {
        const { accessToken, refreshToken, user } = res.data.data;
        setAuth(user, accessToken, refreshToken);

        if (user.role === 'ADMIN') {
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

  return (
    <div className="min-h-screen paper-grain text-[#141311] flex flex-col">
      {/* Compact Top Bar */}
      <div className="border-b border-[#dcd5c7] bg-[#f7f4ed]/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <BrandMark variant="light" />
          </Link>
          <div className="flex items-center gap-5 text-sm">
            <Link to="/about" className="text-[#57524a] hover:text-[#141311] font-medium transition-colors hidden sm:inline">
              About
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[#57524a] hover:text-[#b83b24] font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Split Editorial Layout */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-16">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden lg:block lg:col-span-6 space-y-6 pr-4"
          >
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b83b24] font-semibold">
              Member Desk Access
            </p>
            <h1 className="font-serif font-bold text-4xl leading-[1.1] tracking-tight text-[#141311]">
              Pick up right where your <span className="italic text-[#b83b24]">morning reading</span> left off.
            </h1>
            <p className="text-sm text-[#4a453d] leading-relaxed">
              Sign in to access today&apos;s synced newspaper editions, your uploaded PDF notes,
              and grounded page-cited UPSC Q&amp;A.
            </p>

            <div className="space-y-3 pt-4 border-t border-[#dcd5c7]">
              {[
                'Your uploaded PDFs and bookmarks stay private to your account.',
                'Rotating SHA-256 refresh tokens keep sessions secure across refreshes.',
                'Dedicated Admin Console access for verified administrators.',
              ].map((line) => (
                <div key={line} className="flex items-start gap-2.5 text-xs text-[#4a453d]">
                  <CheckCircle2 className="w-4 h-4 text-[#1b4d3e] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 w-full max-w-md mx-auto"
          >
            <div className="bg-white rounded-2xl border border-[#cfc7b8] shadow-[0_18px_45px_-22px_rgba(20,19,17,0.22)] p-7 sm:p-9">
              <div className="mb-6">
                <h2 className="font-serif font-bold text-2xl text-[#141311]">Sign in</h2>
                <p className="text-xs text-[#6d665c] mt-1">
                  Enter your credentials to open your UPSC NewsHub workspace.
                </p>
              </div>

              {/* Role Portal Selector */}
              <div className="mb-6 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#f4f0e6] border border-[#e0d9cb]">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRoleTab('ASPIRANT');
                    setError(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    selectedRoleTab === 'ASPIRANT'
                      ? 'bg-[#141311] text-[#f7f4ed] shadow-sm'
                      : 'text-[#57524a] hover:text-[#141311]'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Aspirant Portal</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRoleTab('ADMIN');
                    setError(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    selectedRoleTab === 'ADMIN'
                      ? 'bg-[#b83b24] text-white shadow-sm'
                      : 'text-[#57524a] hover:text-[#141311]'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Console</span>
                </button>
              </div>

              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-[#fdf1ee] border border-[#e7bfb5] text-[#9e2f1b] text-xs font-medium flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                <div>
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57524a] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8a8275] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={selectedRoleTab === 'ADMIN' ? 'admin@example.com' : 'aspirant@example.com'}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-[#faf8f3] border border-[#d6cebf] text-[#141311] placeholder-[#9c9487] focus:outline-none focus:border-[#b83b24] focus:bg-white focus:ring-2 focus:ring-[#b83b24]/15 transition-all"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57524a] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8a8275] absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl text-sm bg-[#faf8f3] border border-[#d6cebf] text-[#141311] placeholder-[#9c9487] focus:outline-none focus:border-[#b83b24] focus:bg-white focus:ring-2 focus:ring-[#b83b24]/15 transition-all"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 p-1 text-[#736c61] hover:text-[#141311] transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isLoading && loadingSeconds >= 2 && (
                  <div className="p-3 rounded-xl bg-[#f4f0e6] border border-[#dcd5c7] text-xs text-[#4a453d] space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-[#141311]">
                      <Server className="w-3.5 h-3.5 text-[#b83b24] animate-pulse" />
                      <span>
                        {loadingSeconds < 6
                          ? 'Connecting to server...'
                          : loadingSeconds < 20
                          ? 'Waking up cloud instance (free-tier cold start)...'
                          : 'Still starting up — thank you for waiting...'}
                      </span>
                    </div>
                    <div className="w-full bg-[#e0d9cb] rounded-full h-1 overflow-hidden">
                      <div
                        className="bg-[#b83b24] h-full rounded-full transition-all duration-1000"
                        style={{ width: `${Math.min(95, loadingSeconds * 4)}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-70 mt-2 ${
                    selectedRoleTab === 'ADMIN'
                      ? 'bg-[#b83b24] hover:bg-[#992e1a]'
                      : 'bg-[#141311] hover:bg-[#b83b24]'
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
                      <span>{selectedRoleTab === 'ADMIN' ? 'Sign in to Admin Console' : 'Sign in as Aspirant'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 text-center pt-5 border-t border-[#ece6da]">
                <p className="text-xs text-[#6d665c]">
                  New Aspirant?{' '}
                  <Link to="/register" className="font-semibold text-[#b83b24] hover:underline">
                    Create an Account
                  </Link>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
