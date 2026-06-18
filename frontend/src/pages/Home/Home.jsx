import React from 'react';
import { Link } from 'react-router-dom';
import { FiUser, FiCheckCircle, FiUsers, FiClock, FiCheck } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import './style/Home.css';

const Home = () => {
  const { isDarkMode, toggleDarkMode } = useTheme();

  const features = [
    {
      icon: FiCheckCircle,
      title: 'Task Management',
      description: 'Create, organize and track tasks with ease. Set priorities and deadlines.'
    },
    {
      icon: FiUsers,
      title: 'Team Collaboration',
      description: 'Work together with your team. Assign tasks and track progress.'
    },
    {
      icon: FiClock,
      title: 'Deadline Tracking',
      description: 'Never miss a deadline with smart reminders and calendar integration.'
    }
  ];

  const basicFeatures = ['Limited projects', 'Access to basic features', 'Limited collaborations'];
  const premiumFeatures = ['Unlimited projects', 'Early access to new features', 'Priority support', 'Unlimited collaboration', 'Chat access'];

  return (
    <div className="home-page">
      {/* Main Header */}
      <header className="home-header">
        <div className="container">
          <div className="header-content">
            <div className="header-left">
              <Link to="/" className="home-logo">
                <span className="logo-text gradient-text">Taskify</span>
              </Link>
              <p className="logo-tagline">The Best Platform for Task Management</p>
            </div>
            <Link to="/login" className="signin-link">
              <FiUser size={18} />
              <span>Sign In to Get Started</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Sub Header */}
      <nav className="home-nav">
        <div className="container">
          <div className="nav-content">
            <span className="nav-home">HOME</span>
            <div className="nav-links">
              <a href="#features" className="nav-link">Features</a>
              <a href="#pricing" className="nav-link">Pricing</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <h1 className="hero-title">
            Manage your projects efficiently from A to Z
          </h1>
          <Link to="/login" className="hero-btn gradient-bg">
            Sign In to Get Started
          </Link>
        </div>
      </section>

      {/* Settings Section */}
      <section className="settings-section">
        <div className="container settings-grid">
          <div className="settings-card">
            <h3>Theme</h3>
            <p>{isDarkMode ? 'Dark Mode' : 'Light Mode'}</p>
            <button type="button" className="toggle-btn" onClick={toggleDarkMode}>
              {isDarkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="container">
          <h2 className="section-title">Our Features</h2>
          <p className="section-subtitle">Everything you need to manage your tasks effectively</p>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon gradient-bg">
                  <feature.icon size={28} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="pricing-section">
        <div className="container">
          <h2 className="section-title">Pricing Plans</h2>
          <p className="section-subtitle">Choose the plan that works for you</p>
          <div className="pricing-grid">
            <div className="pricing-card">
              <h3 className="plan-name">BASIC</h3>
              <ul className="pricing-features">
                {basicFeatures.map((item, index) => (
                  <li key={index}>
                    <FiCheck className="check-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="plan-price">
                <span className="price">0frs</span>
                <span className="period">/month</span>
              </div>
              <Link to="/login" className="plan-btn">Start Now</Link>
            </div>

            <div className="pricing-card premium">
              <div className="popular-badge">POPULAR</div>
              <h3 className="plan-name">PREMIUM</h3>
              <ul className="pricing-features">
                {premiumFeatures.map((item, index) => (
                  <li key={index}>
                    <FiCheck className="check-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="plan-price">
                <span className="price">2500frs</span>
                <span className="period">/month</span>
              </div>
              <Link to="/payment" className="plan-btn gradient-bg">Subscribe</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2 className="cta-title">Ready to transform the way you work?</h2>
          <Link to="/login" className="cta-btn gradient-bg">Sign In Now</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="container">
          <div className="footer-content">
            <span className="footer-logo gradient-text">Taskify</span>
            <p className="footer-text">© 2024 Taskify. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
