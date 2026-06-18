// FIX #2: replace() from react-router was called as a plain function — navigation never happened.
//         useNavigate() is now used correctly throughout.
// FIX #7: confirmPassword field added.
// FIX #10: full client-side validation added.
// FIX #11: dead code removed (handleNewUser timeout, duplicate AuthContext import, unused replace).
//          Register page now only handles registration; login is on Login.jsx.

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FiUser, FiMail, FiLock, FiEye, FiEyeOff,
  FiBriefcase, FiChevronDown, FiCheck
} from 'react-icons/fi';
import './styles/Auth.css';

const JOB_OPTIONS = [
  'Software Developer', 'Project Manager', 'Designer', 'Teacher',
  'Marketing Manager', 'Data Analyst', 'Product Manager', 'HR Manager',
  'Sales Representative', 'Content Writer', 'Business Analyst', 'Student', 'Other'
];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate(); // FIX #2: was commented out

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '',
    password: '', confirmPassword: '', job: ''   // FIX #7: confirmPassword added
  });
  const [showPassword, setShowPassword]           = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showJobModal, setShowJobModal]           = useState(false);
  const [loading, setLoading]                     = useState(false);
  const [errors, setErrors]                       = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleJobSelect = (job) => {
    setFormData({ ...formData, job: job === 'Other' ? '' : job });
    setShowJobModal(false);
    if (errors.job) setErrors({ ...errors, job: '' });
  };

  // FIX #10: full client-side validation
  const validate = () => {
    const errs = {};
    if (!formData.firstName.trim())               errs.firstName       = 'First name is required';
    if (!formData.lastName.trim())                errs.lastName        = 'Last name is required';
    if (!formData.email.trim())                   errs.email           = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email         = 'Enter a valid email address';
    if (!formData.password)                       errs.password        = 'Password is required';
    else if (formData.password.length < 6)        errs.password        = 'Password must be at least 6 characters';
    // FIX #7: confirm password check
    if (!formData.confirmPassword)                errs.confirmPassword = 'Please confirm your password';
    else if (formData.confirmPassword !== formData.password)
                                                  errs.confirmPassword = 'Passwords do not match';
    if (!formData.job.trim())                     errs.job             = 'Please select or enter your job';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    const result = await register(formData);
    setLoading(false);

    if (result.success) {
      toast.success('Account created! Welcome to Taskify 🎉');
      navigate('/dashboard', { replace: true }); // FIX #2: was replace('/dashboard') — does nothing
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container auth-container-wide">
        <div className="auth-card register-card">
          <Link to="/" className="auth-logo">
            <span className="gradient-text">Taskify</span>
          </Link>

          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">
            Already have an account? <Link to="/login" className="auth-link">Log in</Link>
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* First & Last name */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <div className={`input-wrapper ${errors.firstName ? 'input-error' : ''}`}>
                  <FiUser className="input-icon" />
                  <input type="text" name="firstName" placeholder="First name"
                    value={formData.firstName} onChange={handleChange} className="form-input" />
                </div>
                {errors.firstName && <span className="field-error">{errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <div className={`input-wrapper ${errors.lastName ? 'input-error' : ''}`}>
                  <FiUser className="input-icon" />
                  <input type="text" name="lastName" placeholder="Last name"
                    value={formData.lastName} onChange={handleChange} className="form-input" />
                </div>
                {errors.lastName && <span className="field-error">{errors.lastName}</span>}
              </div>
            </div>

            {/* Job */}
            <div className="form-group">
              <label className="form-label">Job / Career</label>
              <div className={`input-wrapper job-input ${errors.job ? 'input-error' : ''}`}
                   onClick={() => setShowJobModal(true)}>
                <FiBriefcase className="input-icon" />
                <input type="text" name="job" placeholder="Select or type your job"
                  value={formData.job} onChange={handleChange} className="form-input" readOnly />
                <FiChevronDown className="dropdown-icon" />
              </div>
              {errors.job && <span className="field-error">{errors.job}</span>}

              {showJobModal && (
                <div className="job-modal" onClick={() => setShowJobModal(false)}>
                  <div className="job-modal-content" onClick={(e) => e.stopPropagation()}>
                    <h3>Select Your Job</h3>
                    <div className="job-options">
                      {JOB_OPTIONS.map((job) => (
                        <button key={job} type="button" className={`job-option ${formData.job === job ? 'selected' : ''}`}
                          onClick={() => handleJobSelect(job)}>
                          {job}
                          {formData.job === job && <FiCheck className="job-check" />}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="job-modal-close" onClick={() => setShowJobModal(false)}>
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className={`input-wrapper ${errors.email ? 'input-error' : ''}`}>
                <FiMail className="input-icon" />
                <input type="email" name="email" placeholder="Enter your email"
                  value={formData.email} onChange={handleChange} className="form-input"
                  autoComplete="email" />
              </div>
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className={`input-wrapper ${errors.password ? 'input-error' : ''}`}>
                <FiLock className="input-icon" />
                <input type={showPassword ? 'text' : 'password'} name="password"
                  placeholder="Create a password (min. 6 characters)"
                  value={formData.password} onChange={handleChange} className="form-input"
                  autoComplete="new-password" />
                <button type="button" className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            {/* Confirm Password — FIX #7 */}
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className={`input-wrapper ${errors.confirmPassword ? 'input-error' : ''}`}>
                <FiLock className="input-icon" />
                <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword} onChange={handleChange} className="form-input"
                  autoComplete="new-password" />
                <button type="button" className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
            </div>

            <button type="submit" className="auth-btn gradient-bg" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>

      <div className="auth-background">
        <div className="gradient-circle circle-1"></div>
        <div className="gradient-circle circle-2"></div>
      </div>
    </div>
  );
};

export default Register;