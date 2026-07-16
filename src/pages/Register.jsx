import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { signUp } = useAuth();
  const navigate = useNavigate();
  
  // Mutable ref to prevent duplicate concurrent submissions
  const isSubmitting = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting.current) return;
    setError('');

    // Email validation: must end with @gmail.com (explicit check for TLD)
    if (!email.toLowerCase().endsWith('@gmail.com')) {
      setError('Email address must be a Gmail account ending with @gmail.com.');
      return;
    }

    // Phone validation: must contain exactly 10 digits
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      setError('Phone number must contain exactly 10 digits (e.g. 9876543210).');
      return;
    }

    // Password validation: minimum 8 characters
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    isSubmitting.current = true;
    setLoading(true);
    let hasSucceeded = false;

    try {
      const metadata = {
        full_name: fullName,
        company_name: companyName || '', // Optional
        phone: '+91' + phone, // Automatically prepend fixed Indian prefix
        role: 'customer' // Default role for registering users
      };
      
      const { data, error: authError } = await signUp(email, password, metadata);
      
      if (authError) {
        setError(authError.message);
      } else {
        hasSucceeded = true;
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
      if (!hasSucceeded) {
        isSubmitting.current = false;
      }
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh',
      padding: '40px 20px'
    }}>
      <div className="card" style={{
        width: '100%',
        maxWidth: '550px',
        boxShadow: 'var(--shadow-lg)',
        padding: '40px 35px'
      }}>
        <div className="text-center mb-24">
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '8px' }}>Wholesale Registration</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Register your business for bulk ordering and custom invoices
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'var(--error-light)',
            color: 'var(--error)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            marginBottom: '20px',
            border: '1px solid rgba(239, 68, 68, 0.2)'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: 'var(--success-light)',
            color: 'var(--success)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            marginBottom: '20px',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            Registration successful! Please check your email to verify your account. Redirecting to login...
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-2" style={{ gap: '16px', marginBottom: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="fullName">Contact Name</label>
              <input
                type="text"
                id="fullName"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="form-control"
                required
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="companyName">Company Name <span style={{ color: 'var(--text-muted)', fontWeight: '400', fontSize: '0.8rem' }}>(Optional)</span></label>
              <input
                type="text"
                id="companyName"
                placeholder="Apex Traders LLC (Optional)"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          <div className="grid grid-2" style={{ gap: '16px', marginBottom: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control"
                pattern="[a-zA-Z0-9._%+-]+@gmail\.com"
                title="Please enter a valid Gmail address ending with @gmail.com"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="phone">Phone Number</label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#fff',
                overflow: 'hidden',
                height: '42px',
                width: '100%'
              }}>
                <span style={{
                  padding: '0 12px',
                  backgroundColor: 'var(--bg-main)',
                  borderRight: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  userSelect: 'none'
                }}>
                  +91
                </span>
                <input
                  type="text"
                  id="phone"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => {
                    // Allow only digits, max 10 characters
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setPhone(val);
                  }}
                  style={{
                    border: 'none',
                    outline: 'none',
                    flex: 1,
                    padding: '0 12px',
                    height: '100%',
                    fontSize: '0.875rem',
                    backgroundColor: 'transparent'
                  }}
                  pattern="\d{10}"
                  maxLength="10"
                  title="Please enter exactly 10 digits"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-2" style={{ gap: '16px', marginBottom: '24px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control"
                minLength="8"
                title="Password must be at least 8 characters long"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="form-control"
                minLength="8"
                title="Passwords must match and be at least 8 characters long"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register Business'}
          </button>
        </form>

        <div className="text-center" style={{ marginTop: '24px', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Already have a wholesale account? </span>
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};
