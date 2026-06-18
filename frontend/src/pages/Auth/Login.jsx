import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiEye, FiEyeOff, FiAlertCircle } from 'react-icons/fi';
import './styles/Auth.css';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [formData, setFormData]         = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [errors, setErrors]             = useState({});

  // FIX #8: show a message when redirected here due to an expired session
  const expiredSession = searchParams.get('reason') === 'expired';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  // FIX #10: client-side validation before hitting the server
  const validate = () => {
    const errs = {};
    if (!formData.email.trim())                           errs.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email))       errs.email    = 'Enter a valid email address';
    if (!formData.password)                               errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    const result = await login(formData.email, formData.password);
    setLoading(false);

    if (result.success) {
      toast.success('Login successful!');
      navigate('/dashboard', { replace: true });
    } else {
      console.log ('LOGIN_ERROR: ', result)
      toast.error(result.error);
    }
  };

  // ─── Forgot password ───────────────────────────────────────────────────────
  const [showForgot, setShowForgot]     = useState(false);
  const [forgotEmail, setForgotEmail]   = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim() || !/\S+@\S+\.\S+/.test(forgotEmail)) {
      toast.error('Enter a valid email address'); return;
    }
    setForgotLoading(true);
    try {
      await authAPI.forgotPassword(forgotEmail);
      toast.success('Check your email for the reset link.');
      setShowForgot(false);
      setForgotEmail('');
    } catch {
      toast.error('Failed to send reset email. Try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <Link to="/" className="auth-logo">
            <span className="gradient-text">Taskify</span>
          </Link>

          {/* FIX #8: expired session banner */}
          {expiredSession && (
            <div className="auth-banner warning">
              <FiAlertCircle />
              <span>Your session expired. Please log in again.</span>
            </div>
          )}

          {!showForgot ? (
            <>
              <h1 className="auth-title">Welcome back</h1>
              <p className="auth-subtitle">
                No account? <Link to="/register" className="auth-link">Create one</Link>
              </p>

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {/* Email */}
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <div className={`input-wrapper ${errors.email ? 'input-error' : ''}`}>
                    <FiMail className="input-icon" />
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-input"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>

                {/* Password */}
                <div className="form-group">
                  <div className="label-row">
                    <label className="form-label">Password</label>
                    {/* FIX #6: forgot password link */}
                    <button type="button" className="forgot-link" onClick={() => setShowForgot(true)}>
                      Forgot password?
                    </button>
                  </div>
                  <div className={`input-wrapper ${errors.password ? 'input-error' : ''}`}>
                    <FiLock className="input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      className="form-input"
                      autoComplete="current-password"
                    />
                    <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                  {errors.password && <span className="field-error">{errors.password}</span>}
                </div>

                <button type="submit" className="auth-btn gradient-bg" disabled={loading}>
                  {loading ? 'Logging in…' : 'Login'}
                </button>
              </form>
            </>
          ) : (
            /* ── Forgot password panel ── */
            <>
              <h1 className="auth-title">Reset password</h1>
              <p className="auth-subtitle">Enter your email and we'll send you a reset link.</p>
              <form className="auth-form" onSubmit={handleForgotPassword}>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <div className="input-wrapper">
                    <FiMail className="input-icon" />
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="form-input"
                      autoFocus
                    />
                  </div>
                </div>
                <button type="submit" className="auth-btn gradient-bg" disabled={forgotLoading}>
                  {forgotLoading ? 'Sending…' : 'Send Reset Link'}
                </button>
                <button type="button" className="auth-back-btn" onClick={() => setShowForgot(false)}>
                  ← Back to login
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="auth-background">
        <div className="gradient-circle circle-1"></div>
        <div className="gradient-circle circle-2"></div>
      </div>
    </div>
  );
};

export default Login;