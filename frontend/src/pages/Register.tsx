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
} from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PublicNavbar } from '../components/PublicNavbar';
import { CreativeMotionCanvas } from '../components/CreativeMotionCanvas';
import { KineticAstrolabe } from '../components/KineticAstrolabe';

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

  // Pre-warm backend when user opens registration page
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

  const activeTheme = showAdminField ? 'gold' : 'vermilion';

  return (
    <div className="min-h-screen bg-[#0c0b0a] text-[#faf8f3] flex flex-col relative selection:bg-[#e56348]/30 selection:text-white">
      <CreativeMotionCanvas theme={activeTheme} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar />

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-14">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Kinetic Art Stage (Zero inside-user-page content) */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex lg:col-span-6 flex-col items-center text-center space-y-6"
            >
              <KineticAstrolabe
                theme={activeTheme}
                size="md"
                captionTop="NEW MEMBER"
                captionBottom="ENROLLMENT"
              />

              <div className="space-y-2 max-w-sm">
                <h1 className="font-serif font-bold text-3xl leading-tight text-[#faf8f3]">
                  Begin your <span className="italic kinetic-shimmer-text">focused</span> journey.
                </h1>
                <p className="text-sm text-[#9e9689] leading-relaxed">
                  Create your private account in seconds to enter your personal UPSC NewsHub desk.
                </p>
              </div>
            </motion.div>

            {/* Right Animated Conic-Beam Glass Sign Up Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex items-center justify-center"
            >
              <div
                className={`w-full max-w-md rounded-3xl p-[1.5px] animated-beam-border shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)] ${
                  showAdminField ? 'animated-beam-border-gold' : ''
                }`}
              >
                <div className="relative z-10 rounded-[22.5px] bg-[#141311]/92 backdrop-blur-2xl p-7 sm:p-9">
                  <div className="mb-6">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#e56348] font-semibold mb-1.5">
                      Get Started
                    </p>
                    <h2 className="font-serif font-bold text-3xl text-[#faf8f3]">Create Account</h2>
                    <p className="text-xs text-[#9e9689] mt-1">
                      Register for your private UPSC NewsHub workspace.
                    </p>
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
                        Full Name
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-[#787166] absolute left-3.5 top-3" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Full Name"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white/[0.04] border border-white/12 text-[#faf8f3] placeholder-[#6d665c] focus:outline-none focus:border-[#f0c05a]/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#f0c05a]/15 transition-all"
                          autoComplete="name"
                        />
                      </div>
                    </div>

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
                          placeholder="aspirant@example.com"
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
                          placeholder="Min. 6 characters"
                          className="w-full pl-10 pr-11 py-2.5 rounded-xl text-sm bg-white/[0.04] border border-white/12 text-[#faf8f3] placeholder-[#6d665c] focus:outline-none focus:border-[#f0c05a]/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#f0c05a]/15 transition-all"
                          autoComplete="new-password"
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

                    <div>
                      <label className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#b8b1a5] mb-1.5">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#787166] absolute left-3.5 top-3" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white/[0.04] border border-white/12 text-[#faf8f3] placeholder-[#6d665c] focus:outline-none focus:border-[#f0c05a]/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#f0c05a]/15 transition-all"
                          autoComplete="new-password"
                        />
                      </div>
                    </div>

                    {/* Optional Admin Secret Toggle */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAdminField(!showAdminField)}
                        className="flex items-center gap-1.5 text-xs font-medium text-[#9e9689] hover:text-[#f0c05a] transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Registering as Administrator?</span>
                        {showAdminField ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <AnimatePresence>
                        {showAdminField && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2.5 p-3.5 rounded-xl bg-[#f0c05a]/10 border border-[#f0c05a]/30 space-y-1.5 overflow-hidden"
                          >
                            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#f0c05a]">
                              Admin Access Key (Optional)
                            </label>
                            <input
                              type="password"
                              value={adminSecret}
                              onChange={(e) => setAdminSecret(e.target.value)}
                              placeholder="Enter admin key"
                              className="w-full px-3.5 py-2 rounded-lg text-xs bg-[#0c0b0a]/70 border border-white/15 text-[#faf8f3] placeholder-[#787166] focus:outline-none focus:border-[#f0c05a] transition-all"
                              autoComplete="off"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      className={`btn-sheen w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-70 mt-2 shadow-lg ${
                        showAdminField
                          ? 'bg-gradient-to-r from-[#b08024] to-[#d4a044] shadow-[#b08024]/30'
                          : 'bg-gradient-to-r from-[#b83b24] to-[#df5b3d] shadow-[#b83b24]/35'
                      }`}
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

                  <div className="mt-6 text-center pt-5 border-t border-white/10">
                    <p className="text-xs text-[#9e9689]">
                      Already have an account?{' '}
                      <Link to="/login" className="font-semibold text-[#f0c05a] hover:underline">
                        Sign in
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
