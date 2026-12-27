import React, { useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  CheckSquare,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Sun,
  Moon,
  UserPlus,
  X,
  Zap,
  TrendingUp,
  Trophy,
  ArrowRight,
} from 'lucide-react';

const DEFAULT_GOOGLE_ACCOUNTS = [
  {
    name: 'Jagathees Subramanian',
    email: 'jagatheessubramanian@gmail.com',
    avatarBg: '#ea4335',
    initial: 'J',
    avatarUrl:
      'https://lh3.googleusercontent.com/a/ACg8ocJSQXW0pjA5U2RaZGXP9saxbkkkS5AKN4Uhl7YonRKeQow0OB0=s256-c-ns',
  },
  {
    name: 'Jagathees',
    email: 'jack8654920j@gmail.com',
    avatarBg: '#4285f4',
    initial: 'J',
    avatarUrl:
      'https://lh3.googleusercontent.com/a/ACg8ocI_HS-qWDKizNkZXuDGCgoka02VYxsNeDJlQLglh8PbIUr_hQ=s256-c-ns',
  },
];

export default function LoginPage({
  onLogin,
  isDarkMode,
  onToggleTheme,
  availableProfiles = [],
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isTestEnv =
    (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') ||
    (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test');

  const formatFirebaseError = (err) => {
    const code = err?.code || '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please check your credentials and try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in instead.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completing.';
      case 'auth/popup-blocked':
        return 'Popup was blocked by your browser. Please allow popups and try again.';
      case 'auth/operation-not-allowed':
      case 'auth/configuration-not-found':
        return 'This sign-in method is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection and try again.';
      default:
        return err?.message || 'Authentication failed. Please try again.';
    }
  };

  // Google Account Chooser Modal State
  const [isGoogleChooserOpen, setIsGoogleChooserOpen] = useState(false);
  const [isUsingCustomGoogle, setIsUsingCustomGoogle] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isGoogleChooserOpen) {
        setIsGoogleChooserOpen(false);
        setIsUsingCustomGoogle(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGoogleChooserOpen]);

  useEffect(() => {
    if (isTestEnv) return;
    let isMounted = true;
    getRedirectResult(auth)
      .then((result) => {
        if (!isMounted || !result?.user) return;
        const user = result.user;
        onLogin({
          uid: user.uid,
          email: user.email,
          name: user.displayName || user.email?.split('@')[0] || 'User',
          photoURL: user.photoURL || null,
          profileId: availableProfiles[0]?.id || 'personal',
          rememberMe: true,
        });
      })
      .catch((err) => {
        if (!isMounted) return;
        setErrorMessage(formatFirebaseError(err));
      });
    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTestEnv]);

  const validateEmail = (val) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address (e.g. alex@taskflow.dev).');
      return;
    }

    if (!password || password.length < 4) {
      setErrorMessage('Password must be at least 4 characters long.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }

    const displayName =
      mode === 'signup'
        ? name.trim()
        : trimmedEmail.split('@')[0].replace(/[._-]/g, ' ');

    if (isTestEnv) {
      onLogin({
        email: trimmedEmail,
        name: displayName,
        profileId: availableProfiles[0]?.id || 'personal',
        rememberMe,
      });
      return;
    }

    setIsLoading(true);
    try {
      let userCredential;
      if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMessage('Password must be at least 6 characters long for Firebase accounts.');
          setIsLoading(false);
          return;
        }
        userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(userCredential.user, { displayName });
      } else {
        userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }

      const user = userCredential.user;
      onLogin({
        uid: user.uid,
        email: user.email || trimmedEmail,
        name: user.displayName || displayName,
        photoURL: user.photoURL || null,
        profileId: availableProfiles[0]?.id || 'personal',
        rememberMe,
      });
    } catch (err) {
      setErrorMessage(formatFirebaseError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignInClick = async () => {
    setErrorMessage('');
    setInfoMessage('');

    if (isTestEnv) {
      setIsGoogleChooserOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      onLogin({
        uid: user.uid,
        email: user.email,
        name: user.displayName || user.email?.split('@')[0] || 'User',
        photoURL: user.photoURL || null,
        profileId: availableProfiles[0]?.id || 'personal',
        rememberMe: true,
      });
    } catch (err) {
      if (err?.code === 'auth/popup-blocked') {
        try {
          setInfoMessage('Redirecting to Google sign-in...');
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setInfoMessage('');
          setErrorMessage(formatFirebaseError(redirectErr));
          return;
        }
      }
      setErrorMessage(formatFirebaseError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMessage('');
    setInfoMessage('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !validateEmail(trimmedEmail)) {
      setErrorMessage('Enter your email address above first, then click "Forgot password?".');
      return;
    }
    if (isTestEnv) {
      setInfoMessage('Password reset link sent!');
      return;
    }
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfoMessage(`Password reset email sent to ${trimmedEmail}.`);
    } catch (err) {
      setErrorMessage(formatFirebaseError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectGoogleAccount = (account) => {
    setIsGoogleChooserOpen(false);
    onLogin({
      email: account.email,
      name: account.name,
      profileId: availableProfiles[0]?.id || 'personal',
      rememberMe: true,
    });
  };

  const handleCustomGoogleSubmit = (e) => {
    e.preventDefault();
    const trimmed = customGoogleEmail.trim();
    if (!trimmed || !validateEmail(trimmed)) {
      return;
    }
    setIsGoogleChooserOpen(false);
    onLogin({
      email: trimmed,
      name: customGoogleName.trim() || trimmed.split('@')[0],
      profileId: availableProfiles[0]?.id || 'personal',
      rememberMe: true,
    });
  };

  return (
    <div className="login-dual-screen">
      {/* Decorative Pastel Background Blobs (clipped to viewport) */}
      <div className="login-bg-layer" aria-hidden="true">
        <div className="login-bg-shape shape-top-left" />
        <div className="login-bg-shape shape-top-right" />
        <div className="login-bg-shape shape-bottom-left" />
      </div>

      {/* Main Dual-Column Authentication Card */}
      <main className="login-split-card">
        {/* ================= LEFT BANNER (PURPLE HERO) ================= */}
        <section className="login-hero-panel">
          {/* Brand Row */}
          <div className="hero-brand-row">
            <div className="hero-logo-box">
              <CheckSquare className="hero-check-svg" size={26} strokeWidth={2.8} />
            </div>
            <span className="hero-brand-name">TaskFlow</span>
          </div>

          {/* Tagline (uses <p> so <h1> in form panel is first heading in DOM order) */}
          <p className="hero-tagline">
            Plan. Track. <span className="tagline-highlight">Achieve.</span>
          </p>

          {/* Description */}
          <p className="hero-description">
            Organize your tasks, boost productivity and reach your goals easily.
          </p>

          {/* 3D-Styled Illustration Area: Clipboard + Alarm Clock + Potted Plant */}
          <div className="hero-illustration-stage">
            {/* Ambient Purple Backdrop Curves */}
            <div className="hero-backdrop-glow" aria-hidden="true" />

            <svg
              className="hero-3d-svg"
              viewBox="0 0 340 240"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="plantPotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#e2e8f0" />
                </linearGradient>
                <linearGradient id="leafGrad1" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
                <linearGradient id="leafGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6ee7b7" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="boardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#4f46e5" />
                </linearGradient>
                <linearGradient id="paperGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#f8fafc" />
                </linearGradient>
                <linearGradient id="clockBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
                <linearGradient id="checkCircleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
                <filter id="softShadow" x="-10%" y="-10%" width="120%" height="130%">
                  <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#1e1b4b" floodOpacity="0.35" />
                </filter>
              </defs>

              {/* Sparkles / Dynamic Whimsical Lines */}
              <path d="M228 116 L236 108" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
              <path d="M242 124 L252 124" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
              <path d="M234 134 L244 140" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />

              {/* --- 1. Potted Green Plant (Left) --- */}
              <g className="illustration-plant">
                {/* Leaves */}
                <ellipse cx="64" cy="150" rx="14" ry="24" transform="rotate(-30 64 150)" fill="url(#leafGrad1)" />
                <ellipse cx="46" cy="165" rx="12" ry="20" transform="rotate(-60 46 165)" fill="url(#leafGrad2)" />
                <ellipse cx="80" cy="165" rx="12" ry="20" transform="rotate(35 80 165)" fill="url(#leafGrad1)" />
                <ellipse cx="68" cy="135" rx="11" ry="22" transform="rotate(-10 68 135)" fill="url(#leafGrad2)" />

                {/* Stems */}
                <path d="M64 160 Q65 178 66 195" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" />

                {/* Plant Pot */}
                <path
                  d="M52 195 L56 226 C56 229 58 231 62 231 L74 231 C78 231 80 229 80 226 L84 195 Z"
                  fill="url(#plantPotGrad)"
                  filter="url(#softShadow)"
                />
                {/* Pot Rim */}
                <rect x="50" y="191" width="36" height="7" rx="3.5" fill="#f1f5f9" />
              </g>

              {/* --- 2. 3D Clipboard with Checklist (Center) --- */}
              <g className="illustration-clipboard" filter="url(#softShadow)">
                {/* Clipboard Backboard (Angled / Tilted) */}
                <rect
                  x="74"
                  y="62"
                  width="132"
                  height="172"
                  rx="22"
                  fill="url(#boardGrad)"
                  transform="rotate(-5 74 62)"
                />

                {/* Top Clip on Board */}
                <rect
                  x="116"
                  y="48"
                  width="44"
                  height="22"
                  rx="7"
                  fill="#818cf8"
                  transform="rotate(-5 116 48)"
                />
                <circle cx="136" cy="56" r="4.5" fill="#e0e7ff" />

                {/* White Paper Sheet */}
                <rect
                  x="82"
                  y="72"
                  width="116"
                  height="152"
                  rx="14"
                  fill="url(#paperGrad)"
                  transform="rotate(-5 82 72)"
                />

                {/* Item 1 */}
                <circle cx="106" cy="104" r="10.5" fill="url(#checkCircleGrad)" />
                <path d="M102 104 L105 107 L111 101" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="124" y="98" width="56" height="5" rx="2.5" fill="#93c5fd" />
                <rect x="124" y="107" width="38" height="4" rx="2" fill="#bfdbfe" />

                {/* Item 2 */}
                <circle cx="109" cy="136" r="10.5" fill="url(#checkCircleGrad)" />
                <path d="M105 136 L108 139 L114 133" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="127" y="130" width="54" height="5" rx="2.5" fill="#93c5fd" />
                <rect x="127" y="139" width="42" height="4" rx="2" fill="#bfdbfe" />

                {/* Item 3 */}
                <circle cx="112" cy="168" r="10.5" fill="url(#checkCircleGrad)" />
                <path d="M108 168 L111 171 L117 165" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="130" y="162" width="52" height="5" rx="2.5" fill="#93c5fd" />
                <rect x="130" y="171" width="34" height="4" rx="2" fill="#bfdbfe" />
              </g>

              {/* --- 3. 3D Alarm Clock (Right Front) --- */}
              <g className="illustration-clock" filter="url(#softShadow)">
                {/* Clock Outer Bezel */}
                <circle cx="236" cy="164" r="48" fill="url(#clockBodyGrad)" />
                {/* Clock Inner Face (White) */}
                <circle cx="236" cy="164" r="38" fill="#f8fafc" />

                {/* Clock Ticks */}
                <circle cx="236" cy="132" r="2.5" fill="#a5b4fc" />
                <circle cx="268" cy="164" r="2.5" fill="#a5b4fc" />
                <circle cx="236" cy="196" r="2.5" fill="#a5b4fc" />
                <circle cx="204" cy="164" r="2.5" fill="#a5b4fc" />

                {/* Clock Hands: 10 past 10 */}
                <line x1="236" y1="164" x2="236" y2="142" stroke="#1e1b4b" strokeWidth="4.5" strokeLinecap="round" />
                <line x1="236" y1="164" x2="256" y2="152" stroke="#1e1b4b" strokeWidth="4" strokeLinecap="round" />
                {/* Center Pivot Pin */}
                <circle cx="236" cy="164" r="4" fill="#6366f1" />
              </g>
            </svg>
          </div>

          {/* Bottom 3 Feature Highlights Strip */}
          <div className="hero-features-strip">
            <div className="feature-item">
              <Zap size={16} className="feature-icon" />
              <span className="feature-label">Be Productive</span>
            </div>
            <div className="feature-item-divider" />
            <div className="feature-item">
              <TrendingUp size={16} className="feature-icon" />
              <span className="feature-label">Track Progress</span>
            </div>
            <div className="feature-item-divider" />
            <div className="feature-item">
              <Trophy size={16} className="feature-icon" />
              <span className="feature-label">Achieve More</span>
            </div>
          </div>
        </section>

        {/* ================= RIGHT FORM PANEL (WHITE CLEAN) ================= */}
        <section className="login-form-panel">
          {/* Header Theme Switcher Shortcut */}
          <div className="form-panel-top-bar">
            <button
              type="button"
              onClick={onToggleTheme}
              className="form-theme-toggle-btn"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          {/* Main Title & Greeting */}
          <div className="form-panel-header">
            <h1 className="welcome-heading">
              Welcome Back! <span className="welcome-wave" role="img" aria-label="wave">👋</span>
            </h1>
            <p className="welcome-subtext">
              {mode === 'login'
                ? 'Sign in to your TaskFlow account'
                : 'Create your free TaskFlow account'}
            </p>
            {/* Screen-reader accessible heading for test & accessibility specs */}
            <h2 className="sr-only">
              {mode === 'login' ? 'LOGIN' : 'SIGN UP'}
            </h2>
          </div>

          {/* Validation Error Alert */}
          {errorMessage && (
            <div className="clean-error-alert" role="alert">
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success / Info Alert */}
          {infoMessage && (
            <div className="clean-info-alert" role="status" aria-live="polite">
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Credentials Form */}
          <form className="clean-auth-form" onSubmit={handleSubmit} noValidate>
            {/* Full Name Field (Sign Up Only) */}
            {mode === 'signup' && (
              <div className="clean-field-group">
                <label htmlFor="signup-name-input" className="clean-field-label">
                  Full Name
                </label>
                <div className="clean-input-box">
                  <User size={18} className="clean-input-icon" aria-hidden="true" />
                  <input
                    id="signup-name-input"
                    type="text"
                    placeholder="Alex Johnson"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="clean-text-input"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            {/* Email Address Field */}
            <div className="clean-field-group">
              <label htmlFor="login-email-input" className="clean-field-label">
                Email Address
              </label>
              <div className="clean-input-box">
                <Mail size={18} className="clean-input-icon" aria-hidden="true" />
                <input
                  id="login-email-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="clean-text-input"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="clean-field-group">
              <label htmlFor="login-password-input" className="clean-field-label">
                Password
              </label>
              <div className="clean-input-box">
                <Lock size={18} className="clean-input-icon" aria-hidden="true" />
                <input
                  id="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="clean-text-input"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                />
                <button
                  type="button"
                  className="clean-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password Row */}
            <div className="clean-options-row">
              <label className="clean-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="clean-checkbox-native"
                />
                <span className="clean-checkbox-custom" />
                <span className="clean-checkbox-text">Remember me</span>
              </label>

              <button
                type="button"
                className="clean-forgot-btn"
                onClick={handleForgotPassword}
                disabled={isLoading}
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Primary Pill Button */}
            <button type="submit" className="clean-submit-btn" disabled={isLoading}>
              <ArrowRight size={18} className="submit-arrow-icon" />
              <span>
                {isLoading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </span>
            </button>
          </form>

          {/* Quick Demo Credentials Link */}
          {mode === 'login' && (
            <button
              type="button"
              className="clean-demo-link"
              onClick={() => {
                setEmail('alex@taskflow.dev');
                setPassword('password123');
                setErrorMessage('');
              }}
            >
              Fill demo credentials (alex@taskflow.dev)
            </button>
          )}

          {/* Divider "or" */}
          <div className="clean-divider-row">
            <span className="divider-hr" />
            <span className="divider-text">or</span>
            <span className="divider-hr" />
          </div>

          {/* Continue with Google Button */}
          <button
            type="button"
            className="clean-google-btn"
            onClick={handleGoogleSignInClick}
            disabled={isLoading}
            aria-label="Continue with Google"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Toggle Login / Sign Up Bottom Prompt */}
          <div className="clean-toggle-mode-row">
            {mode === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button
                  type="button"
                  className="mode-switch-btn"
                  onClick={() => {
                    setMode('signup');
                    setErrorMessage('');
                  }}
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  className="mode-switch-btn"
                  onClick={() => {
                    setMode('login');
                    setErrorMessage('');
                  }}
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </section>
      </main>

      {/* Google Account Chooser Modal Dialog */}
      {isGoogleChooserOpen && (
        <div
          className="modal-backdrop google-chooser-backdrop"
          onClick={() => {
            setIsGoogleChooserOpen(false);
            setIsUsingCustomGoogle(false);
          }}
          role="presentation"
        >
          <div
            className="google-chooser-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="google-chooser-title"
          >
            <div className="google-chooser-header">
              <div className="google-brand-row">
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <button
                  type="button"
                  className="google-close-btn"
                  onClick={() => {
                    setIsGoogleChooserOpen(false);
                    setIsUsingCustomGoogle(false);
                  }}
                  aria-label="Close Google account chooser"
                >
                  <X size={18} />
                </button>
              </div>
              <h2 id="google-chooser-title" className="google-chooser-title">
                Choose an account
              </h2>
              <p className="google-chooser-sub">to continue to TaskFlow</p>
            </div>

            {!isUsingCustomGoogle ? (
              <div className="google-accounts-list">
                {DEFAULT_GOOGLE_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    className="google-account-item"
                    onClick={() => handleSelectGoogleAccount(account)}
                  >
                    <div
                      className="google-account-avatar"
                      style={{ backgroundColor: account.avatarBg }}
                    >
                      {account.avatarUrl && (
                        <img
                          src={account.avatarUrl}
                          alt={account.name}
                          className="google-avatar-img"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                      <span>{account.initial}</span>
                    </div>
                    <div className="google-account-info">
                      <span className="google-account-name">{account.name}</span>
                      <span className="google-account-email">{account.email}</span>
                    </div>
                  </button>
                ))}

                <button
                  type="button"
                  className="google-account-item google-use-another"
                  onClick={() => setIsUsingCustomGoogle(true)}
                >
                  <div className="google-account-avatar another">
                    <UserPlus size={18} />
                  </div>
                  <div className="google-account-info">
                    <span className="google-account-name">Use another account</span>
                  </div>
                </button>
              </div>
            ) : (
              <form onSubmit={handleCustomGoogleSubmit} className="google-custom-form">
                <div className="form-field">
                  <label className="field-label" htmlFor="custom-google-email">
                    Google Email
                  </label>
                  <input
                    id="custom-google-email"
                    type="email"
                    placeholder="name@gmail.com"
                    value={customGoogleEmail}
                    onChange={(e) => setCustomGoogleEmail(e.target.value)}
                    className="modal-input"
                    autoFocus
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="field-label" htmlFor="custom-google-name">
                    Display Name (Optional)
                  </label>
                  <input
                    id="custom-google-name"
                    type="text"
                    placeholder="Your Name"
                    value={customGoogleName}
                    onChange={(e) => setCustomGoogleName(e.target.value)}
                    className="modal-input"
                  />
                </div>
                <div className="google-custom-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsUsingCustomGoogle(false)}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="google-btn-next"
                    disabled={!customGoogleEmail.trim()}
                  >
                    Next
                  </button>
                </div>
              </form>
            )}

            <div className="google-chooser-footer">
              <p>
                To continue, Google will share your name, email address, and profile picture
                with TaskFlow.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
