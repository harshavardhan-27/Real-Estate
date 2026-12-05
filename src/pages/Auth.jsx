import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Building2,
  CheckCircle,
  Phone,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';

const AuthPageShell = ({ pageMode = 'signin' }) => {
  const isRegisterPage = pageMode === 'register';
  const isSignInPage = pageMode === 'signin';

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states (zero hardcoded passwords!)
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [successNotice, setSuccessNotice] = useState('');

  const { login, signup } = useAuth();
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '';

  useEffect(() => {
    setErrors({});
    setPassword('');
    setConfirmPassword('');
    if (location.state?.successMessage) {
      setSuccessNotice(location.state.successMessage);
    } else {
      setSuccessNotice('');
    }
  }, [pageMode, location.pathname, location.state]);

  const validateEmail = (str) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);

  const handleCredentialSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!identifier.trim()) {
      newErrors.identifier = 'Username or email address is required.';
    }
    if (!password) {
      newErrors.password = 'Password is required.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const result = await login(identifier, password);
    setSubmitting(false);

    if (!result.success) {
      setErrors({ form: result.error });
      showToast(result.error, 'error');
    } else {
      const successMsg = `Sign in successful! Welcome, ${result.user.name}.`;
      setSuccessNotice(successMsg);
      showToast(successMsg, 'success');
      const roleLower = (result.user.role || '').toLowerCase();
      const isAdminUser = roleLower === 'super admin' || roleLower === 'admin';
      if (isAdminUser) {
        navigate(redirectPath && redirectPath.startsWith('/admin') ? redirectPath : '/admin', { replace: true });
      } else {
        navigate(redirectPath && !redirectPath.startsWith('/admin') ? redirectPath : '/', { replace: true });
      }
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!name.trim()) newErrors.name = 'Full name is required.';
    if (!email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email format.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSuccessNotice('');
    setSubmitting(true);
    const result = await signup(name, email, password, phone);
    setSubmitting(false);

    if (!result.success) {
      setErrors({ form: result.error });
      showToast(result.error, 'error');
    } else {
      const msg = 'Registration Successful! Please sign in to continue.';
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      setIdentifier('');
      showToast(msg, 'success');
      navigate(
        redirectPath ? `/signin?redirect=${encodeURIComponent(redirectPath)}` : '/signin',
        { replace: true, state: { successMessage: msg } }
      );
    }
  };

  const headingTitle = isRegisterPage
    ? 'Register Client Account'
    : 'Authorized Sign In';

  const headingDescription = isRegisterPage
    ? 'Create a verified Client Account to save properties and submit property purchase or visit requests.'
    : 'Sign in with your verified credentials to request property visits, track approvals, manage saved estates, or access authorized admin tools.';

  return (
    <div className="auth-page-container">
      <div className="auth-box-card">
        {/* Left Visual Luxury Column */}
        <div className="auth-visual-col">
          <div className="auth-visual-overlay"></div>
          <div className="auth-visual-content">
            <div className="auth-logo-badge">
              <Building2 size={24} color="#D4AF37" />
              <span className="font-serif">ARUNODAYA</span>
            </div>
            <div className="auth-visual-text">
              <span className="eyebrow eyebrow-light">Private Client & Executive Access</span>
              <h2 className="font-serif">{settings.site_name || 'Arunodaya Luxury Real Estate'}</h2>
              <p>
                {headingDescription}
              </p>
            </div>
            <div className="auth-features-list">
              <div className="auth-feat-item">
                <CheckCircle size={18} color="var(--gold-accent)" />
                <span>PBKDF2 SHA-512 Encrypted Credentials</span>
              </div>
              <div className="auth-feat-item">
                <CheckCircle size={18} color="var(--gold-accent)" />
                <span>Verified Client Property Request Tracking</span>
              </div>
              <div className="auth-feat-item">
                <CheckCircle size={18} color="var(--gold-accent)" />
                <span>Persistent SQLite Database Sessions</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="auth-form-col">
          <div className="auth-tabs">
            <Link
              to={redirectPath ? `/signin?redirect=${encodeURIComponent(redirectPath)}` : '/signin'}
              className={`auth-tab ${isSignInPage ? 'active' : ''}`}
              style={{ textAlign: 'center', textDecoration: 'none' }}
            >
              Sign In
            </Link>
            <Link
              to={redirectPath ? `/register?redirect=${encodeURIComponent(redirectPath)}` : '/register'}
              className={`auth-tab ${isRegisterPage ? 'active' : ''}`}
              style={{ textAlign: 'center', textDecoration: 'none' }}
            >
              Register Client Account
            </Link>
          </div>

          <div className="demo-credentials-box">
            <div className="demo-header">
              <ShieldCheck size={16} color="var(--primary)" />
              <span>{headingTitle}</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              {isRegisterPage
                ? 'After creating your client account, you will be redirected to the Sign In page.'
                : 'Clients and admins may sign in using their registered Username or Email and password.'}
            </p>
          </div>

          {successNotice && !isRegisterPage && (
            <div className="auth-success-banner">
              {successNotice}
            </div>
          )}

          {errors.form && (
            <div className="auth-error-banner">
              {errors.form}
            </div>
          )}

          {!isRegisterPage ? (
            <form onSubmit={handleCredentialSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label">Username or Email Address</label>
                <div className="input-with-icon">
                  <User size={16} />
                  <input
                    type="text"
                    placeholder="Enter your username or email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="form-input"
                    autoComplete="username"
                  />
                </div>
                {errors.identifier && <span className="form-error">{errors.identifier}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-with-icon">
                  <Lock size={16} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '1rem' }} disabled={submitting}>
                <span>{submitting ? 'Verifying...' : 'Sign In'}</span>
                <ArrowRight size={16} />
              </button>

              <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
                Don&apos;t have a Client Account?{' '}
                <Link to={redirectPath ? `/register?redirect=${encodeURIComponent(redirectPath)}` : '/register'} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  Register Client Account
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <div className="input-with-icon">
                  <User size={16} />
                  <input
                    type="text"
                    placeholder="e.g. Ananya Deshmukh"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-input"
                  />
                </div>
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <div className="input-with-icon">
                    <Mail size={16} />
                    <input
                      type="email"
                      placeholder="name@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div className="input-with-icon">
                    <Phone size={16} />
                    <input
                      type="tel"
                      placeholder="+91 ..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password (min 6 characters) *</label>
                <div className="input-with-icon">
                  <Lock size={16} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <div className="input-with-icon">
                  <Lock size={16} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="form-input"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '1rem' }} disabled={submitting}>
                <span>{submitting ? 'Creating Account...' : 'Create Client Account'}</span>
                <ArrowRight size={16} />
              </button>

              <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
                Already have an account?{' '}
                <Link to={redirectPath ? `/signin?redirect=${encodeURIComponent(redirectPath)}` : '/signin'} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  Sign In
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const SignInPage = () => <AuthPageShell pageMode="signin" />;
export const RegisterPage = () => <AuthPageShell pageMode="register" />;

export const Auth = () => {
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  if (modeParam === 'register') return <RegisterPage />;
  return <SignInPage />;
};
