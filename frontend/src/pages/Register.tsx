import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  ChevronDown,
  ChevronUp,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PublicNavbar } from '../components/PublicNavbar';
import { AnimatedEditorialBackdrop } from '../components/AnimatedEditorialBackdrop';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminSecret, setAdminSecret] = useState('');
  const [showAdminField, setShowAdminField] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Pre-warm backend when user opens the registration page (helps Render free-tier cold starts)
  useEffect(() => {
    api.get('/auth/health').catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsLoading(true);

    try {
      const payload: { name: string; email: string; password: string; adminSecret?: string } = {
        name: trimmedName,
        email: trimmedEmail,
        password,
      };
      if (adminSecret.trim()) {
        payload.adminSecret = adminSecret.trim();
      }

      const res = await api.post('/auth/register', payload);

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
        setError(apiErr.response.data?.message || 'Registration failed. Please check your inputs.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#141311] flex flex-col relative">
      <AnimatedEditorialBackdrop accent={showAdminField ? 'brass' : 'vermilion'} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-14">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Animated Obsidian Showcase */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex lg:col-span-6 rounded-3xl bg-[#141311] text-[#f7f4ed] border border-[#2c2a26] p-9 flex-col justify-between relative overflow-hidden shadow-[0_24px_60px_-24px_rgba(20,19,17,0.45)]"
            >
              <svg
                className="absolute -right-24 -bottom-24 w-96 h-96 opacity-25 pointer-events-none"
                viewBox="0 0 360 360"
                fill="none"
                aria-hidden="true"
              >
                <motion.circle
                  cx="180"
                  cy="180"
                  r="148"
                  stroke="#e56f57"
                  strokeWidth="1.1"
                  strokeDasharray="6 9"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
                  style={{ originX: '180px', originY: '180px' }}
                />
                <motion.circle
                  cx="180"
                  cy="180"
                  r="98"
                  stroke="#e3b557"
                  strokeWidth="0.9"
                  strokeDasharray="3 8"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                  style={{ originX: '180px', originY: '180px' }}
                />
              </svg>

              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 font-mono text-[10.5px] uppercase tracking-[0.15em] text-[#e3b557]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>New Aspirant Enrollment</span>
                </div>

                <h1 className="font-serif font-bold text-3xl xl:text-4xl leading-[1.12] tracking-tight">
                  Build a disciplined, <span className="italic text-[#e56f57]">citation-backed</span> current affairs notebook.
                </h1>

                <p className="text-sm text-[#b5aea2] leading-relaxed">
                  Create your private research workspace in under a minute — zero credit card,
                  zero cluttered social feeds.
                </p>
              </div>

              <div className="relative z-10 space-y-3 my-8">
                {[
                  'Daily synced broadsheets with calendar archive & inline reader',
                  'Upload PDF notes up to 50 MB for 400-word overlapping indexing',
                  '1-click Prelims MCQs & 200-word Mains model answer outlines',
                ].map((benefit, idx) => (
                  <motion.div
                    key={benefit}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + idx * 0.1 }}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#e6e0d4]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </motion.div>
                ))}
              </div>

              <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-[#9c9487]">
                <span>Role: USER (or verified ADMIN)</span>
                <span>50 MB PDF Limit</span>
              </div>
            </motion.div>

            {/* Right Form Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex items-center"
            >
              <div className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-md rounded-3xl border border-[#cfc7b8] shadow-[0_22px_55px_-24px_rgba(20,19,17,0.25)] p-7 sm:p-9">
                <div className="mb-6">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#b83b24] font-semibold mb-1">
                    Get Started
                  </p>
                  <h2 className="font-serif font-bold text-3xl text-[#141311]">Create Account</h2>
                  <p className="text-xs text-[#6d665c] mt-1">
                    Start your UPSC CSE research desk in seconds.
                  </p>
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
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-[#8a8275] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Full Name"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-[#faf8f3] border border-[#d6cebf] text-[#141311] placeholder-[#9c9487] focus:outline-none focus:border-[#b83b24] focus:bg-white focus:ring-2 focus:ring-[#b83b24]/15 transition-all"
                        autoComplete="name"
                      />
                    </div>
                  </div>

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
                        placeholder="aspirant@example.com"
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
                        placeholder="At least 6 characters"
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl text-sm bg-[#faf8f3] border border-[#d6cebf] text-[#141311] placeholder-[#9c9487] focus:outline-none focus:border-[#b83b24] focus:bg-white focus:ring-2 focus:ring-[#b83b24]/15 transition-all"
                        autoComplete="new-password"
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

                  <div>
                    <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57524a] mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8a8275] absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-[#faf8f3] border border-[#d6cebf] text-[#141311] placeholder-[#9c9487] focus:outline-none focus:border-[#b83b24] focus:bg-white focus:ring-2 focus:ring-[#b83b24]/15 transition-all"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>

                  {/* Optional Admin Passphrase */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAdminField(!showAdminField)}
                      className="text-xs text-[#57524a] hover:text-[#b83b24] font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Registering as Administrator?</span>
                      {showAdminField ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <AnimatePresence>
                      {showAdminField && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-2.5 p-3.5 rounded-xl bg-[#faf8f3] border border-[#dcd5c7]">
                            <label className="block font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#57524a] mb-1">
                              Admin Secret Key
                            </label>
                            <input
                              type="password"
                              value={adminSecret}
                              onChange={(e) => setAdminSecret(e.target.value)}
                              placeholder="Enter private admin passphrase"
                              className="w-full px-3 py-2 rounded-lg text-xs bg-white border border-[#d6cebf] text-[#141311] placeholder-[#9c9487] focus:outline-none focus:border-[#b08024]"
                            />
                            <p className="text-[11px] text-[#736c61] mt-1">
                              Leave blank if you are registering as a regular UPSC aspirant.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[#141311] hover:bg-[#b83b24] transition-colors disabled:opacity-60 mt-2 shadow-sm"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </form>

                <div className="mt-6 text-center pt-5 border-t border-[#ece6da]">
                  <p className="text-xs text-[#6d665c]">
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-[#b83b24] hover:underline">
                      Login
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
