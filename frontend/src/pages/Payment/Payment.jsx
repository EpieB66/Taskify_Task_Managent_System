// import React, { useState } from 'react';
// import { FiCheck, FiCreditCard, FiArrowLeft } from 'react-icons/fi';
// import { Link, useNavigate } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import './style/Payment.css';

// const Payment = () => {
//   const navigate = useNavigate();
//   const [selectedPlan, setSelectedPlan] = useState('premium');
//   const [billingCycle, setBillingCycle] = useState('monthly');
//   const [loading, setLoading] = useState(false);

//   const plans = {
//     basic: {
//       name: 'Basic',
//       monthlyPrice: 0,
//       yearlyPrice: 0,
//       features: ['Limited Projects', 'Access to basic features', 'Limited Collaborations', 'Email support'],
//     },
//     premium: {
//       name: 'Pro',
//       monthlyPrice: 2500,
//       yearlyPrice: 25000,
//       features: ['Unlimited projects', '25 team members', 'Advanced analytics', 'Priority support', 'Custom integrations'],
//     },
//     /*enterprise: {
//       name: 'Enterprise',
//       monthlyPrice: 99,
//       yearlyPrice: 990,
//       features: ['Unlimited everything', 'Unlimited team members', 'Custom analytics', '24/7 support', 'API access', 'SSO'],
//     },*/
//   };

//   const handlePayment = async (e) => {
//     e.preventDefault();
//     setLoading(true);
    
//     // Simulate payment processing
//     setTimeout(() => {
//       toast.success('Payment successful! Welcome to Taskify Premium!');
//       setLoading(false);
//       navigate('/dashboard');
//     }, 2000);
//   };

//   const getPrice = (planKey) => {
//     return billingCycle === 'monthly' 
//       ? plans[planKey].monthlyPrice 
//       : plans[planKey].yearlyPrice;
//   };

//   return (
//     <div className="payment-page">
//       <div className="payment-container">
//         <Link to="/" className="back-link">
//           <FiArrowLeft /> Back to Home
//         </Link>

//         <div className="payment-header">
//           <h1>Choose Your Plan</h1>
//           <p>Select the perfect plan for your team</p>
          
//           <div className="billing-toggle">
//             <button
//               className={billingCycle === 'monthly' ? 'active' : ''}
//               onClick={() => setBillingCycle('monthly')}
//             >
//               Monthly
//             </button>
//             <button
//               className={billingCycle === 'yearly' ? 'active' : ''}
//               onClick={() => setBillingCycle('yearly')}
//             >
//               Yearly <span className="discount">Save 20%</span>
//             </button>
//           </div>
//         </div>

//         <div className="plans-grid">
//           {Object.entries(plans).map(([key, plan]) => (
//             <div
//               key={key}
//               className={`plan-card fcfa{selectedPlan === key ? 'selected' : ''} fcfa{key === 'premium' ? 'popular' : ''}`}
//               onClick={() => setSelectedPlan(key)}
//             >
//               {key === 'pro' && <span className="popular-badge">Most Popular</span>}
//               <h2>{plan.name}</h2>
//               <div className="plan-price">
//                 <span className="currency">fcfa</span>
//                 <span className="amount">{getPrice(key)}</span>
//                 <span className="period">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
//               </div>
//               <ul className="plan-features">
//                 {plan.features.map((feature, index) => (
//                   <li key={index}>
//                     <FiCheck className="check-icon" />
//                     {feature}
//                   </li>
//                 ))}
//               </ul>
//               <button className={`select-plan-btn fcfa{selectedPlan === key ? 'selected' : ''}`}>
//                 {selectedPlan === key ? 'Selected' : 'Select Plan'}
//               </button>
//             </div>
//           ))}
//         </div>

//         <form className="payment-form" onSubmit={handlePayment}>
//           <h2>Payment Details</h2>
//           <p className="form-subtitle">
//             You are subscribing to <strong>{plans[selectedPlan].name}</strong> - fcfa{getPrice(selectedPlan)}/{billingCycle === 'monthly' ? 'month' : 'year'}
//           </p>

//           <div className="form-group">
//             <label>Card Number</label>
//             <div className="card-input">
//               <FiCreditCard className="card-icon" />
//               <input type="text" placeholder="1234 5678 9012 3456" maxLength="19" />
//             </div>
//           </div>

//           <div className="form-row">
//             <div className="form-group">
//               <label>Expiry Date</label>
//               <input type="text" placeholder="MM/YY" maxLength="5" />
//             </div>
//             <div className="form-group">
//               <label>CVC</label>
//               <input type="text" placeholder="123" maxLength="3" />
//             </div>
//           </div>

//           <div className="form-group">
//             <label>Cardholder Name</label>
//             <input type="text" placeholder="Name" />
//           </div>

//           <button type="submit" className="pay-btn" disabled={loading}>
//             {loading ? 'Processing...' : `Pay fcfa{getPrice(selectedPlan)}`}
//           </button>

//           <p className="security-note">
//             <FiCreditCard /> Your payment is secured with 256-bit encryption
//           </p>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default Payment;
