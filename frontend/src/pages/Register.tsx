import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { BrandMark } from '../components/BrandMark';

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
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-14">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden lg:block lg:col-span-6 space-y-6 pr-4"
          >
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#b83b24] font-semibold">
              New Aspirant Enrollment
            </p>
            <h1 className="font-serif font-bold text-4xl leading-[1.1] tracking-tight text-[#141311]">
              Build a disciplined, <span className="italic text-[#b83b24]">citation-backed</span> current affairs notebook.
            </h1>
            <p className="text-sm text-[#4a453d] leading-relaxed">
              Your workspace includes daily newspaper archives, GS-I to GS-IV syllabus feeds,
              personal PDF uploads up to 50 MB, and zero-hallucination page-cited research.
            </p>

            <div className="p-5 rounded-2xl bg-[#efeae0] border border-[#dcd5c7] space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#1b4d3e] font-semibold">
                <BookOpen className="w-3.5 h-3.5" />
                <span>What you get immediately</span>
              </div>
              <p className="text-xs text-[#4a453d] leading-relaxed">
                Full access to the newspaper archive, Prelims MCQ &amp; Mains 200-word generators,
                and private document indexing under your own `USER` workspace.
              </p>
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
                <h2 className="font-serif font-bold text-2xl text-[#141311]">Create Account</h2>
                <p className="text-xs text-[#6d665c] mt-1">
                  Start your UPSC CSE research desk in under a minute.
                </p>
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

                  {showAdminField && (
                    <div className="mt-2.5 p-3.5 rounded-xl bg-[#faf8f3] border border-[#dcd5c7]">
                      <label className="block font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#57524a] mb-1">
                        Admin Secret Key
                      </label>
                      <input
                        type="password"
                        value={adminSecret}
                        onChange={(e) => setAdminSecret(e.target.value)}
                        placeholder="Enter private admin passphrase"
                        className="w-full px-3 py-2 rounded-lg text-xs bg-white border border-[#d6cebf] text-[#141311] placeholder-[#9c9487] focus:outline-none focus:border-[#b83b24]"
                      />
                      <p className="text-[11px] text-[#736c61] mt-1">
                        Leave blank if you are registering as a regular UPSC aspirant.
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[#141311] hover:bg-[#b83b24] transition-colors disabled:opacity-60 mt-2"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 text-center pt-5 border-t border-[#ece6da]">
                <p className="text-xs text-[#6d665c]">
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-[#b83b24] hover:underline">
                    Sign in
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
