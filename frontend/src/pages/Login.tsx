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
import { CreativeMotionCanvas } from '../components/CreativeMotionCanvas';
import { KineticAstrolabe } from '../components/KineticAstrolabe';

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

  const isAdmin = selectedRoleTab === 'ADMIN';
  const activeTheme = isAdmin ? 'gold' : 'vermilion';

  return (
    <div className="min-h-screen bg-[#0c0b0a] text-[#faf8f3] flex flex-col relative selection:bg-[#e56348]/30 selection:text-white">
      <CreativeMotionCanvas theme={activeTheme} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-14">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Creative Kinetic Art Stage (Zero inside-user-page content) */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex lg:col-span-6 flex-col items-center text-center space-y-6"
            >
              <KineticAstrolabe
                theme={activeTheme}
                size="md"
                captionTop={isAdmin ? 'ADMIN GATE' : 'MEMBER GATE'}
                captionBottom={isAdmin ? 'CONSOLE' : 'PORTAL'}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedRoleTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-2 max-w-sm"
                >
                  <h1 className="font-serif font-bold text-3xl leading-tight text-[#faf8f3]">
                    {isAdmin ? (
                      <>
                        Administrator <span className="italic text-[#f0c05a]">Access</span>
                      </>
                    ) : (
                      <>
                        Welcome back, <span className="italic kinetic-shimmer-text">Aspirant</span>
                      </>
                    )}
                  </h1>
                  <p className="text-sm text-[#9e9689] leading-relaxed">
                    {isAdmin
                      ? 'Authenticate with your administrator credentials to enter the console.'
                      : 'Sign in to step into your private UPSC NewsHub study desk.'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Right Animated Conic-Beam Glass Login Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex items-center justify-center"
            >
              <div
                className={`w-full max-w-md rounded-3xl p-[1.5px] animated-beam-border shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] ${
                  isAdmin ? 'animated-beam-border-gold' : ''
                }`}
              >
                <div className="relative z-10 rounded-[22.5px] bg-[#141311]/92 backdrop-blur-2xl p-7 sm:p-9">
                  <div className="mb-6">
                    <p
                      className={`font-mono text-[10.5px] uppercase tracking-[0.2em] font-semibold mb-1.5 ${
                        isAdmin ? 'text-[#f0c05a]' : 'text-[#e56348]'
                      }`}
                    >
                      {isAdmin ? 'Admin Portal' : 'Member Login'}
                    </p>
                    <h2 className="font-serif font-bold text-3xl text-[#faf8f3]">Sign In</h2>
                    <p className="text-xs text-[#9e9689] mt-1">
                      Enter your credentials to unlock your private workspace.
                    </p>
                  </div>

                  {/* Spring layoutId Portal Switcher */}
                  <div className="mb-6 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10">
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
                          className={`relative py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                            active ? 'text-white' : 'text-[#9e9689] hover:text-[#faf8f3]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="login-role-pill"
                              className={`absolute inset-0 rounded-lg shadow-sm ${
                                tab === 'ADMIN'
                                  ? 'bg-gradient-to-r from-[#b08024] to-[#d4a044]'
                                  : 'bg-gradient-to-r from-[#b83b24] to-[#df5b3d]'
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
                        className="mb-5 p-3.5 rounded-xl bg-[#b83b24]/15 border border-[#e56348]/40 text-[#f8cbc0] text-xs font-medium flex items-start gap-2 overflow-hidden"
                      >
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#e56348]" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                    <div>
                      <label className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#b8b1a5] mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#787166] absolute left-3.5 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={isAdmin ? 'admin@example.com' : 'aspirant@example.com'}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white/[0.04] border border-white/12 text-[#faf8f3] placeholder-[#6d665c] focus:outline-none focus:border-[#f0c05a]/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#f0c05a]/15 transition-all"
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#b8b1a5] mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#787166] absolute left-3.5 top-3" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-11 py-2.5 rounded-xl text-sm bg-white/[0.04] border border-white/12 text-[#faf8f3] placeholder-[#6d665c] focus:outline-none focus:border-[#f0c05a]/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#f0c05a]/15 transition-all"
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 p-1 text-[#8a8275] hover:text-[#faf8f3] transition-colors"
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
                          className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#cbc3b4] space-y-1.5 overflow-hidden"
                        >
                          <div className="flex items-center gap-2 font-semibold text-[#faf8f3]">
                            <Server className="w-3.5 h-3.5 text-[#f0c05a] animate-pulse" />
                            <span>
                              {loadingSeconds < 6
                                ? 'Connecting to server...'
                                : loadingSeconds < 20
                                ? 'Waking up cloud instance (free-tier cold start)...'
                                : 'Still starting up — thank you for waiting...'}
                            </span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-[#e56348] to-[#f0c05a] h-full rounded-full transition-all duration-1000"
                              style={{ width: `${Math.min(95, loadingSeconds * 4)}%` }}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      className={`btn-sheen w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-70 mt-2 shadow-lg ${
                        isAdmin
                          ? 'bg-gradient-to-r from-[#b08024] to-[#d4a044] shadow-[#b08024]/30'
                          : 'bg-gradient-to-r from-[#b83b24] to-[#df5b3d] shadow-[#b83b24]/35'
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
                    </motion.button>
                  </form>

                  <div className="mt-6 text-center pt-5 border-t border-white/10">
                    <p className="text-xs text-[#9e9689]">
                      New here?{' '}
                      <Link to="/register" className="font-semibold text-[#f0c05a] hover:underline">
                        Create an Account
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
