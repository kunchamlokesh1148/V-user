import React, { useState } from 'react';
import { HelpCircle, X, Phone, Mail, MessageCircle, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';

export const GetHelpModal = ({ isOpen, onClose }) => {
  const { user, profile } = useAuth();
  const [issueType, setIssueType] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleRaiseIssue = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!issueType) {
      setError('Please select an issue type.');
      return;
    }

    setLoading(true);

    const activeUserId = user?.id || profile?.id || '17d5e0bb-acf9-439d-bbff-bc6e9e66eecc';
    const issueDescription = description.trim() || `Customer raised an issue regarding: ${issueType}`;

    try {
      const { data, error: insertErr } = await supabase
        .from('customer_issues')
        .insert({
          user_id: activeUserId,
          issue_type: issueType,
          description: issueDescription,
          status: 'Pending',
          created_at: new Date()
        })
        .select();

      if (insertErr) {
        console.error('Supabase error creating customer issue:', insertErr);
        throw insertErr;
      }

      console.log('Customer issue submitted successfully:', data);
      setSuccess('Issue submitted successfully! Our support team is reviewing it.');
      setIssueType('');
      setDescription('');
    } catch (err) {
      console.error('Failed to submit customer issue:', err);
      setError(err.message || 'Failed to submit issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }} onClick={onClose}>
      
      <div style={{
        width: '100%',
        maxWidth: '520px',
        backgroundColor: '#ffffff',
        borderRadius: '28px',
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        animation: 'fadeInUp 0.3s ease-out'
      }} onClick={(e) => e.stopPropagation()}>

        {/* Modal Header */}
        <div style={{
          backgroundColor: '#047857',
          padding: '32px 24px 24px 24px',
          textAlign: 'center',
          color: '#ffffff',
          position: 'relative'
        }}>
          <button 
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              border: 'none',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            <X size={20} />
          </button>

          {/* Help Circle Icon */}
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: '#064e3b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto'
          }}>
            <HelpCircle size={36} style={{ color: '#fbbf24' }} />
          </div>

          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', margin: '0 0 4px 0', color: '#ffffff' }}>Get Help</h2>
          <p style={{ fontSize: '0.9rem', color: '#d1fae5', margin: 0, fontWeight: '500' }}>
            Need Help? Contact Our Support Team
          </p>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px 28px 32px 28px' }}>
          
          {/* Contact Details Card Box */}
          <div style={{
            border: '1px solid #d1fae5',
            backgroundColor: '#f0fdf4',
            borderRadius: '20px',
            padding: '16px 20px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            marginBottom: '20px'
          }}>
            {/* Mobile Support */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Phone size={20} />
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#6b7280', letterSpacing: '0.5px' }}>
                  MOBILE SUPPORT
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0f172a', marginTop: '2px' }}>
                  +91 9247221802
                </div>
              </div>
            </div>

            {/* Email Support */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                backgroundColor: '#fef3c7',
                color: '#b45309',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Mail size={20} />
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#6b7280', letterSpacing: '0.5px' }}>
                  EMAIL SUPPORT
                </div>
                <div style={{ fontSize: '0.825rem', fontWeight: '700', color: '#0f172a', marginTop: '2px', wordBreak: 'break-all' }}>
                  gayatricutmit@gmail.com
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '24px' }}>
            <button 
              onClick={() => window.open('tel:+919247221802')}
              style={{
                backgroundColor: '#047857',
                color: '#ffffff',
                border: 'none',
                borderRadius: '100px',
                padding: '10px 14px',
                fontSize: '0.85rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <Phone size={14} /> Call Now
            </button>

            <button 
              onClick={() => window.open('mailto:gayatricutmit@gmail.com')}
              style={{
                backgroundColor: '#d97706',
                color: '#ffffff',
                border: 'none',
                borderRadius: '100px',
                padding: '10px 14px',
                fontSize: '0.85rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <Mail size={14} /> Send Email
            </button>

            <button 
              onClick={() => window.open('https://wa.me/919247221802')}
              style={{
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '100px',
                padding: '10px 14px',
                fontSize: '0.85rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <MessageCircle size={14} /> WhatsApp
            </button>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '0 0 20px 0' }} />

          {/* Raise an Issue Section */}
          <form onSubmit={handleRaiseIssue} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
              Raise an Issue
            </h3>

            {error && (
              <div style={{
                backgroundColor: '#fef2f2',
                color: '#ef4444',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {success && (
              <div style={{
                backgroundColor: '#ecfdf5',
                color: '#10b981',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <CheckCircle size={16} /> {success}
              </div>
            )}

            <div>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '800',
                color: '#475569',
                letterSpacing: '0.5px',
                marginBottom: '8px',
                textTransform: 'uppercase'
              }}>
                ISSUE TYPE *
              </label>

              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 18px',
                  borderRadius: '100px',
                  border: '2px solid #047857',
                  backgroundColor: '#ffffff',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  color: '#0f172a',
                  outline: 'none',
                  cursor: 'pointer'
                }}
                required
              >
                <option value="">-- Select Issue Type --</option>
                <option value="Missing Item">Missing Item</option>
                <option value="Item Expired">Item Expired</option>
                <option value="Item Damaged">Item Damaged</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                fontWeight: '800',
                color: '#475569',
                letterSpacing: '0.5px',
                marginBottom: '8px',
                textTransform: 'uppercase'
              }}>
                ADDITIONAL DETAILS (OPTIONAL)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Specify order number, item name, or complaint details..."
                rows="3"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '16px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.875rem',
                  outline: 'none',
                  resize: 'none'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                backgroundColor: '#d97706',
                color: '#ffffff',
                border: 'none',
                borderRadius: '100px',
                padding: '14px',
                fontSize: '1rem',
                fontWeight: '800',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(217, 119, 6, 0.3)',
                marginTop: '4px'
              }}
            >
              {loading ? 'Submitting Issue...' : 'Raise Issue'}
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                width: '100%',
                backgroundColor: 'transparent',
                color: '#475569',
                border: '1px solid #cbd5e1',
                borderRadius: '100px',
                padding: '12px',
                fontSize: '0.9rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
