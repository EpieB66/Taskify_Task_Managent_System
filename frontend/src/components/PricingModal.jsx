import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiX, FiCheck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import './PricingModal.css';

const PricingModal = ({ onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const basicFeatures = [
    'Limited projects',
    'Access to basic features',
    'Limited collaborations'
  ];

  const premiumFeatures = [
    'Unlimited projects',
    'Early access to new features',
    'Priority support',
    'Unlimited collaboration',
    'Chat access'
  ];

  const handleSubscribe = () => {
    onClose();
    navigate('/payment');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="pricing-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <FiX size={24} />
        </button>

        <h2 className="modal-title">Choose Your Plan</h2>
        <p className="modal-subtitle">Select the plan that fits your needs</p>

        <div className="pricing-cards">
          <div className={`pricing-card ${user?.subscription === 'basic' ? 'current' : ''}`}>
            {user?.subscription === 'basic' && <span className="current-badge">Current Plan</span>}
            <h3 className="plan-name">BASIC</h3>
            <ul className="plan-features">
              {basicFeatures.map((feature, index) => (
                <li key={index}>
                  <FiCheck className="check-icon" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="plan-price">
              <span className="price">0frs</span>
              <span className="period">/month</span>
            </div>
            <button className="plan-btn" disabled={user?.subscription === 'basic'}>
              {user?.subscription === 'basic' ? 'Current Plan' : 'Start Now'}
            </button>
          </div>

          <div className={`pricing-card premium ${user?.subscription === 'premium' ? 'current' : ''}`}>
            {user?.subscription === 'premium' && <span className="current-badge">Current Plan</span>}
            <div className="popular-badge">POPULAR</div>
            <h3 className="plan-name">PREMIUM</h3>
            <ul className="plan-features">
              {premiumFeatures.map((feature, index) => (
                <li key={index}>
                  <FiCheck className="check-icon" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="plan-price">
              <span className="price">2500frs</span>
              <span className="period">/month</span>
            </div>
            <button 
              className="plan-btn gradient-bg"
              onClick={handleSubscribe}
              disabled={user?.subscription === 'premium'}
            >
              {user?.subscription === 'premium' ? 'Current Plan' : 'Subscribe'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingModal;
