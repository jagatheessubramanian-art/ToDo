import React, { useState, useEffect, useRef } from 'react';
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
  User,
  Eye,
  EyeOff,
  Sun,
  Moon,
  UserPlus,
  X,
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

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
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
  );
}

export default function LoginPage({
  onLogin,
  onGoogleAuthStart,
  onGoogleAuthCancel,
  isDarkMode,
  onToggleTheme,
  availableProfiles = [],
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const isRegister = mode === 'signup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authStage, setAuthStage] = useState('idle'); // 'idle' | 'email-loading' | 'google-loading' | 'success'
  const [isGoogleFlow, setIsGoogleFlow] = useState(false);
  const animTimersRef = useRef([]);

  useEffect(() => {
    return () => {
      animTimersRef.current.forEach((id) => clearTimeout(id));
      animTimersRef.current = [];
    };
  }, []);

  const isMobileViewport = () =>
    typeof window !== 'undefined' && window.innerWidth <= 760;

  const completeLoginWithAnimation = (payload, fromGoogle = false) => {
    if (isTestEnv) {
      onLogin(payload);
      return;
    }

    if (fromGoogle) {
      // Run Google halo -> emerald checkmark AFTER Google account login succeeds
      setIsGoogleFlow(true);
      setAuthStage('google-loading');
      const t1 = setTimeout(() => setAuthStage('success'), 900);
      const t2 = setTimeout(() => onLogin(payload), 1750);
      animTimersRef.current.push(t1, t2);
      return;
    }

    if (isMobileViewport()) {
      setIsGoogleFlow(false);
      setAuthStage('success');
      const t1 = setTimeout(() => onLogin(payload), 850);
      animTimersRef.current.push(t1);
      return;
    }

    onLogin(payload);
  };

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

  // Google Account Chooser Modal State (used in test env)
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
    if (isTestEnv) return undefined;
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

  const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setInfoMessage('');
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
    setIsGoogleFlow(false);
    setAuthStage('email-loading');
    try {
      let userCredential;
      if (mode === 'signup') {
        if (password.length < 6) {
          setErrorMessage('Password must be at least 6 characters long for Firebase accounts.');
          setIsLoading(false);
          setAuthStage('idle');
          return;
        }
        userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(userCredential.user, { displayName });
      } else {
        userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }

      const user = userCredential.user;
      completeLoginWithAnimation({
        uid: user.uid,
        email: user.email || trimmedEmail,
        name: user.displayName || displayName,
        photoURL: user.photoURL || null,
        profileId: availableProfiles[0]?.id || 'personal',
        rememberMe,
      }, false);
    } catch (err) {
      setAuthStage('idle');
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
    if (onGoogleAuthStart) onGoogleAuthStart();
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      completeLoginWithAnimation({
        uid: user.uid,
        email: user.email,
        name: user.displayName || user.email?.split('@')[0] || 'User',
        photoURL: user.photoURL || null,
        profileId: availableProfiles[0]?.id || 'personal',
        rememberMe: true,
      }, true);
    } catch (err) {
      if (onGoogleAuthCancel) onGoogleAuthCancel();
      setAuthStage('idle');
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
    if (!trimmed || !validateEmail(trimmed)) return;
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
      {/* Decorative Clipped Background Blobs */}
      <div className="login-bg-layer" aria-hidden="true">
        <div className="login-bg-shape shape-top-left" />
        <div className="login-bg-shape shape-top-right" />
        <div className="login-bg-shape shape-bottom-left" />
      </div>

      {/* Animated Border Shell (matches reference code) */}
      <div className="auth-border-shell">
        <main className={`auth-card ${isRegister ? 'active' : ''}`} id="authCard">
          {/* Auth Loading / Success Overlay (Google runs on all devices; email spinner mobile-only) */}
          {authStage !== 'idle' && (
            <div
              className={`mobile-auth-stage stage-${authStage} ${isGoogleFlow ? 'is-google-flow' : ''}`}
              aria-live="polite"
              role="status"
            >
              {authStage === 'email-loading' && (
                <div className="mobile-auth-spinner-wrap">
                  <div className="mobile-auth-ripple" aria-hidden="true" />
                  <div className="mobile-auth-pill-spinner">
                    <span className="mobile-auth-ring" aria-hidden="true" />
                  </div>
                </div>
              )}

              {authStage === 'google-loading' && (
                <div className="mobile-auth-google-wrap">
                  <div className="mobile-google-halo" aria-hidden="true" />
                  <div className="mobile-google-badge">
                    <GoogleIcon />
                  </div>
                </div>
              )}

              {authStage === 'success' && (
                <div className="mobile-auth-success-wrap">
                  <div className="mobile-success-glow" aria-hidden="true" />
                  <div className="mobile-success-check-circle" aria-hidden="true">
                    <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="#ffffff"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="mobile-success-label">Sign in Successful</p>
                </div>
              )}
            </div>
          )}

          {/* Theme Switcher Button */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="auth-theme-toggle-btn form-theme-toggle-btn"
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Diagonal Sweeping Curtains (reversed delays cover-then-reveal) */}
          <div className="curved-shape" aria-hidden="true" />
          <div className="curved-shape2" aria-hidden="true" />

          {/* Mobile-only soft 3D emblem (hidden on desktop) */}
          <div className="mobile-login-emblem-wrap" aria-hidden="true">
            <div className="mobile-login-emblem-tile">
              <svg width="40" height="40" viewBox="0 0 48 48" fill="none">
                <defs>
                  <linearGradient id="tfWave1" x1="10" y1="8" x2="26" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#3b82f6" />
                    <stop offset="1" stopColor="#1d4ed8" />
                  </linearGradient>
                  <linearGradient id="tfWave2" x1="18" y1="6" x2="34" y2="38" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#38bdf8" />
                    <stop offset="1" stopColor="#2563eb" />
                  </linearGradient>
                  <linearGradient id="tfWave3" x1="26" y1="4" x2="40" y2="28" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff" />
                    <stop offset="1" stopColor="#c7d2fe" />
                  </linearGradient>
                </defs>
                <path d="M13 17C20 19 25 26 22 38C15 33 10 26 13 17Z" fill="url(#tfWave1)" />
                <path d="M19 10C28 13 33 22 28 34C21 28 16 19 19 10Z" fill="url(#tfWave2)" />
                <path d="M26 5C34 9 38 17 34 26C28 21 23 13 26 5Z" fill="url(#tfWave3)" />
              </svg>
            </div>
          </div>

          {/* ================= LOGIN FORM PANEL (LEFT) ================= */}
          <section
            className="auth-form-box login"
            aria-label="Sign in"
            aria-hidden={isRegister}
            inert={isRegister ? true : undefined}
          >
            <div className="auth-form-kicker">
              <CheckSquare size={15} strokeWidth={2.6} aria-hidden="true" />
              <span>TaskFlow</span>
            </div>
            <h1 className="auth-form-title">Sign In</h1>
            <h2 className="sr-only">LOGIN</h2>

            {errorMessage && !isRegister && (
              <div className="clean-error-alert auth-inline-alert" role="alert">
                <span>{errorMessage}</span>
              </div>
            )}
            {infoMessage && !isRegister && (
              <div className="clean-info-alert auth-inline-alert" role="status" aria-live="polite">
                <span>{infoMessage}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-input-box">
                <input
                  id="login-email-input"
                  type="email"
                  name="email"
                  placeholder=" "
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                <label htmlFor="login-email-input">Email Address</label>
                <Mail size={16} className="auth-input-icon" aria-hidden="true" />
              </div>

              <div className="auth-input-box has-action">
                <input
                  id="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder=" "
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <label htmlFor="login-password-input">Password</label>
                <button
                  type="button"
                  className="auth-eye-btn clean-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={isRegister ? -1 : 0}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="auth-options-row clean-options-row">
                <label className="clean-checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="clean-checkbox-native"
                    tabIndex={isRegister ? -1 : 0}
                  />
                  <span className="clean-checkbox-text">Remember me</span>
                </label>

                <button
                  type="button"
                  className="clean-forgot-btn"
                  onClick={handleForgotPassword}
                  disabled={isLoading}
                  tabIndex={isRegister ? -1 : 0}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="auth-btn-submit"
                disabled={isLoading}
                tabIndex={isRegister ? -1 : 0}
              >
                {isLoading ? 'Please wait...' : 'Sign In'}
              </button>

              <div className="auth-divider-row">
                <span className="divider-hr" />
                <span className="divider-text">or</span>
                <span className="divider-hr" />
              </div>

              <button
                type="button"
                className="auth-google-btn"
                onClick={handleGoogleSignInClick}
                disabled={isLoading}
                aria-label="Continue with Google"
                tabIndex={isRegister ? -1 : 0}
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <p className="auth-switch-row">
                Don&apos;t have an account?
                <button
                  type="button"
                  className="auth-switch-btn mode-switch-btn"
                  onClick={() => switchMode('signup')}
                  tabIndex={isRegister ? -1 : 0}
                >
                  Sign Up
                </button>
              </p>
            </form>
          </section>

          {/* ================= LOGIN INFO PANEL (RIGHT) ================= */}
          <aside className="auth-info-content login" aria-hidden={isRegister}>
            <span className="auth-info-badge">TaskFlow Suite</span>
            <p className="auth-gold-heading">
              Welcome
              <br />
              <em>Back!</em>
            </p>
            <p className="auth-info-copy">
              Sign in to pick up right where you left off.
            </p>
          </aside>

          {/* ================= REGISTER FORM PANEL (RIGHT) ================= */}
          <section
            className="auth-form-box register"
            aria-label="Create account"
            aria-hidden={!isRegister}
            inert={!isRegister ? true : undefined}
          >
            <div className="auth-form-kicker">
              <CheckSquare size={15} strokeWidth={2.6} aria-hidden="true" />
              <span>TaskFlow</span>
            </div>
            <h2 className="auth-form-title">Register</h2>

            {errorMessage && isRegister && (
              <div className="clean-error-alert auth-inline-alert" role="alert">
                <span>{errorMessage}</span>
              </div>
            )}
            {infoMessage && isRegister && (
              <div className="clean-info-alert auth-inline-alert" role="status" aria-live="polite">
                <span>{infoMessage}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-input-box">
                <input
                  id="reg-name-input"
                  type="text"
                  name="name"
                  placeholder=" "
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                  tabIndex={!isRegister ? -1 : 0}
                />
                <label htmlFor="reg-name-input">Full Name</label>
                <User size={16} className="auth-input-icon" aria-hidden="true" />
              </div>

              <div className="auth-input-box">
                <input
                  id="reg-email-input"
                  type="email"
                  name="reg-email"
                  placeholder=" "
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  tabIndex={!isRegister ? -1 : 0}
                />
                <label htmlFor="reg-email-input">Email</label>
                <Mail size={16} className="auth-input-icon" aria-hidden="true" />
              </div>

              <div className="auth-input-box has-action">
                <input
                  id="reg-password-input"
                  type={showPassword ? 'text' : 'password'}
                  name="reg-password"
                  placeholder=" "
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  tabIndex={!isRegister ? -1 : 0}
                />
                <label htmlFor="reg-password-input">Create Password</label>
                <button
                  type="button"
                  className="auth-eye-btn clean-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={!isRegister ? -1 : 0}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <button
                type="submit"
                className="auth-btn-submit"
                disabled={isLoading}
                tabIndex={!isRegister ? -1 : 0}
              >
                {isLoading ? 'Please wait...' : 'Create Account'}
              </button>

              <div className="auth-divider-row">
                <span className="divider-hr" />
                <span className="divider-text">or</span>
                <span className="divider-hr" />
              </div>

              <button
                type="button"
                className="auth-google-btn"
                onClick={handleGoogleSignInClick}
                disabled={isLoading}
                tabIndex={!isRegister ? -1 : 0}
              >
                <GoogleIcon />
                <span>Sign up with Google</span>
              </button>

              <p className="auth-switch-row">
                Already have an account?
                <button
                  type="button"
                  className="auth-switch-btn mode-switch-btn"
                  onClick={() => switchMode('login')}
                  tabIndex={!isRegister ? -1 : 0}
                >
                  Sign In
                </button>
              </p>
            </form>
          </section>

          {/* ================= REGISTER INFO PANEL (LEFT) ================= */}
          <aside className="auth-info-content register" aria-hidden={!isRegister}>
            <span className="auth-info-badge">TaskFlow Suite</span>
            <p className="auth-gold-heading">
              <em>Welcome!</em>
            </p>
            <p className="auth-info-copy">
              Create your account in seconds and organize your day effortlessly.
            </p>
          </aside>
        </main>
      </div>

      {/* Google Account Chooser Modal Dialog (used in test env) */}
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
                <GoogleIcon />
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
