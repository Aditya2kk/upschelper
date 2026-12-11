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
  CheckCircle2,
  Newspaper,
  FileSearch,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PublicNavbar } from '../components/PublicNavbar';
import { AnimatedEditorialBackdrop } from '../components/AnimatedEditorialBackdrop';

const SHOWCASE_SLIDES = [
  {
    tag: 'GROUNDED RETRIEVAL',
    icon: FileSearch,
    title: 'Exact page citations on every query.',
    body: 'Every uploaded PDF is indexed into 400-word overlapping chunks so your Prelims & Mains answers link straight back to the source page.',
  },
  {
    tag: 'MORNING EDITIONS',
    icon: Newspaper,
    title: 'Daily newspapers synced & searchable.',
    body: 'Read The Hindu, Indian Express, and GS-I to GS-IV briefings in one calm desk without switching between scattered channels.',
  },
  {
    tag: 'SESSION SECURITY',
    icon: ShieldCheck,
    title: 'One-time rotating refresh tokens.',
    body: 'Short-lived JWTs paired with SHA-256-hashed rotating refresh tokens, IP rate limiting, and strict owner-scoped document privacy.',
  },
];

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
  const [slideIdx, setSlideIdx] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Pre-warm backend immediately when user arrives on login page
  useEffect(() => {
    api.get('/auth/health').catch(() => {});
  }, []);

  // Rotate left showcase card smoothly
  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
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

  const activeSlide = SHOWCASE_SLIDES[slideIdx];
  const SlideIcon = activeSlide.icon;
  const isAdmin = selectedRoleTab === 'ADMIN';

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#141311] flex flex-col relative">
      <AnimatedEditorialBackdrop accent={isAdmin ? 'brass' : 'vermilion'} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-14">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Animated Dark Obsidian Kinetic Showcase */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex lg:col-span-6 rounded-3xl bg-[#141311] text-[#f7f4ed] border border-[#2c2a26] p-9 flex-col justify-between relative overflow-hidden shadow-[0_24px_60px_-24px_rgba(20,19,17,0.45)]"
            >
              {/* Live orbiting SVG rings inside the dark showcase */}
              <svg
                className="absolute -right-24 -top-24 w-96 h-96 opacity-25 pointer-events-none"
                viewBox="0 0 360 360"
                fill="none"
                aria-hidden="true"
              >
                <motion.circle
                  cx="180"
                  cy="180"
                  r="148"
                  stroke={isAdmin ? '#e3b557' : '#e56f57'}
                  strokeWidth="1.1"
                  strokeDasharray="6 9"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                  style={{ originX: '180px', originY: '180px' }}
                />
                <motion.circle
                  cx="180"
                  cy="180"
                  r="102"
                  stroke="#f3efe6"
                  strokeWidth="0.9"
                  strokeDasharray="2 7"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                  style={{ originX: '180px', originY: '180px' }}
                />
                <motion.circle
                  cx="180"
                  cy="32"
                  r="4"
                  fill={isAdmin ? '#e3b557' : '#e56f57'}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                  style={{ originX: '180px', originY: '180px' }}
                />
              </svg>

              {/* Top mode status badge */}
              <div className="relative z-10 space-y-5">
                <motion.div
                  key={selectedRoleTab}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 font-mono text-[10.5px] uppercase tracking-[0.15em]"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                      isAdmin ? 'bg-[#e3b557]' : 'bg-[#e56f57]'
                    }`}
                  />
                  <span className={isAdmin ? 'text-[#e3b557]' : 'text-[#e56f57]'}>
                    {isAdmin ? 'Administrator Operations Console' : 'Aspirant Research Desk'}
                  </span>
                </motion.div>

                <h1 className="font-serif font-bold text-3xl xl:text-4xl leading-[1.12] tracking-tight">
                  {isAdmin ? (
                    <>
                      Manage ingestion &amp; <span className="italic text-[#e3b557]">platform telemetry</span>.
                    </>
                  ) : (
                    <>
                      Pick up right where your <span className="italic text-[#e56f57]">morning reading</span> left off.
                    </>
                  )}
                </h1>
              </div>

              {/* Animated auto-cycling editorial insight card */}
              <div className="relative z-10 my-8">
                <div className="rounded-2xl bg-[#1d1b18]/90 border border-[#302d28] p-5 min-h-[146px] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSlide.tag}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-2.5"
                    >
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#e3b557]">
                        <SlideIcon className="w-3.5 h-3.5" />
                        <span>{activeSlide.tag}</span>
                      </div>
                      <p className="font-serif font-semibold text-lg text-[#f7f4ed] leading-snug">
                        {activeSlide.title}
                      </p>
                      <p className="text-xs text-[#b5aea2] leading-relaxed">{activeSlide.body}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Interactive progress dots */}
                <div className="flex items-center gap-2 mt-3.5">
                  {SHOWCASE_SLIDES.map((s, i) => (
                    <button
                      key={s.tag}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      aria-label={`Show slide ${i + 1}`}
                      className="h-1.5 rounded-full overflow-hidden transition-all"
                      style={{
                        width: i === slideIdx ? 28 : 8,
                        backgroundColor: i === slideIdx ? (isAdmin ? '#e3b557' : '#e56f57') : '#38342e',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom trust strip */}
              <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-[#9c9487]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Spring Security · JWT</span>
                </span>
                <span>GS-I · II · III · IV</span>
              </div>
            </motion.div>

            {/* Right Interactive Auth Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex items-center"
            >
              <div className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-md rounded-3xl border border-[#cfc7b8] shadow-[0_22px_55px_-24px_rgba(20,19,17,0.25)] p-7 sm:p-9">
                <div className="mb-6">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#b83b24] font-semibold mb-1">
                    Welcome Back
                  </p>
                  <h2 className="font-serif font-bold text-3xl text-[#141311]">Login</h2>
                  <p className="text-xs text-[#6d665c] mt-1">
                    Enter your credentials to open your UPSC NewsHub workspace.
                  </p>
                </div>

                {/* Animated layoutId Portal Selector */}
                <div className="mb-6 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#f4f0e6] border border-[#e0d9cb]">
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
                          active ? 'text-white' : 'text-[#57524a] hover:text-[#141311]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="login-role-pill"
                            className={`absolute inset-0 rounded-lg shadow-sm ${
                              tab === 'ADMIN' ? 'bg-[#b08024]' : 'bg-[#141311]'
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
                          <span>{tab === 'ASPIRANT' ? 'Aspirant Portal' : 'Admin Console'}</span>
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
                      className="mb-5 p-3.5 rounded-xl bg-[#fdf1ee] border border-[#e7bfb5] text-[#9e2f1b] text-xs font-medium flex items-start gap-2 overflow-hidden"
                    >
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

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
                        placeholder={isAdmin ? 'admin@example.com' : 'aspirant@example.com'}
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

                  <AnimatePresence>
                    {isLoading && loadingSeconds >= 2 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 rounded-xl bg-[#f4f0e6] border border-[#dcd5c7] text-xs text-[#4a453d] space-y-1.5 overflow-hidden"
                      >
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
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    className={`w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-70 mt-2 shadow-sm ${
                      isAdmin
                        ? 'bg-[#b08024] hover:bg-[#8a641d]'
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
                        <span>{isAdmin ? 'Login to Admin Console' : 'Login as Aspirant'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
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
    </div>
  );
};
