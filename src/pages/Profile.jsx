import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import { User, Building, Phone, Mail, Award, CheckCircle } from 'lucide-react';

export const Profile = () => {
  const { user, profile, refreshProfile } = useAuth();
  
  // Profile edits state
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setCompanyName(profile.company_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          full_name: fullName,
          company_name: companyName,
          phone: phone,
          updated_at: new Date()
        });

      if (updateError) throw updateError;
      
      setSuccess(true);
      await refreshProfile();
    } catch (err) {
      setError(err.message || 'Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="card text-center" style={{ padding: '60px 40px' }}>
        <h2>Access Restricted</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>
          Please sign in to view your business profile.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '32px' }}>
      
      {/* Left Card: Account Card Overview */}
      <aside className="card text-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', height: 'fit-content' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary-light)',
          color: 'var(--primary)',
          fontSize: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '700'
        }}>
          {fullName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{fullName || 'Wholesale Buyer'}</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{companyName || 'Apex Partner'}</p>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: 'var(--success-light)',
          color: 'var(--success)',
          padding: '6px 14px',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.75rem',
          fontWeight: '700'
        }}>
          <CheckCircle size={14} /> Verified Business Account
        </div>
      </aside>

      {/* Right Card: Profile Edit Form */}
      <div className="card" style={{ padding: '30px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '24px' }}>
          Procurement Profile Settings
        </h2>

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

        {success && (
          <div style={{
            backgroundColor: 'var(--success-light)',
            color: 'var(--success)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            marginBottom: '20px'
          }}>
            Your business profile has been updated successfully.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={16} /> Contact Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Building size={16} /> Company Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="form-control"
              required
            />
          </div>

          <div className="grid grid-2" style={{ gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Phone size={16} /> Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="form-control"
                required
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={16} /> Registered Email
              </label>
              <input
                type="email"
                value={user.email}
                className="form-control"
                disabled
                style={{ backgroundColor: 'var(--bg-main)', cursor: 'not-allowed' }}
              />
            </div>
          </div>

          <div style={{ marginTop: '10px' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
