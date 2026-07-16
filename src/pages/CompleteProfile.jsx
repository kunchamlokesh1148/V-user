import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import { User, Phone, MapPin, CheckCircle } from 'lucide-react';

export const CompleteProfile = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setMobileNumber(profile.mobile_number || '');
      setAddress(profile.address || '');
      setCity(profile.city || '');
      setState(profile.state || '');
      setPincode(profile.pincode || '');
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setLoading(true);

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          full_name: fullName,
          mobile_number: mobileNumber,
          address: address,
          city: city,
          state: state,
          pincode: pincode,
          updated_at: new Date()
        });

      if (updateError) throw updateError;
      
      // Refresh context profile state
      await refreshProfile();
      
      // Redirect to homepage
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to update business profile.');
    } finally {
      setLoading(false);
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
        maxWidth: '600px',
        boxShadow: 'var(--shadow-lg)',
        padding: '40px'
      }}>
        <div className="text-center mb-24">
          <div style={{
            display: 'inline-flex',
            backgroundColor: 'var(--primary-light)',
            color: 'var(--primary)',
            padding: '12px',
            borderRadius: '50%',
            marginBottom: '16px'
          }}>
            <MapPin size={32} />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '8px' }}>Complete Your Business Profile</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Please fill in your company shipping and billing details to proceed to the ordering portal
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'var(--error-light)',
            color: 'var(--error)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="grid grid-2" style={{ gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name / Contact Person</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="form-control"
                placeholder="John Doe"
                required
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Mobile Number</label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="form-control"
                placeholder="10-digit phone number"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Delivery Address (Office/Warehouse)</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="form-control"
              placeholder="Building name, Street address, Area"
              required
            />
          </div>

          <div className="grid grid-3" style={{ gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="form-control"
                placeholder="Mumbai"
                required
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="form-control"
                placeholder="Maharashtra"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Pincode</label>
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="form-control"
                placeholder="400001"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            style={{ padding: '14px', marginTop: '10px' }}
            disabled={loading}
          >
            {loading ? 'Saving Details...' : 'Save Profile & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
};
