import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';
import { LifeBuoy, AlertCircle, Calendar, Clock, MessageSquare, ChevronRight } from 'lucide-react';

export const Support = () => {
  const { user } = useAuth();
  const [issueType, setIssueType] = useState('Missing Item');
  const [description, setDescription] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTickets();

    if (!user) return;
    const channel = supabase
      .channel('support-issues-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'customer_issues',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          console.log('[Realtime] Support issue updated for user');
          fetchTickets();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchTickets = async () => {
    const activeUserId = user?.id || '17d5e0bb-acf9-439d-bbff-bc6e9e66eecc';
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('customer_issues')
        .select('*')
        .eq('user_id', activeUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTickets(data || []);
    } catch (err) {
      console.error('Error fetching support tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    const activeUserId = user?.id || '17d5e0bb-acf9-439d-bbff-bc6e9e66eecc';

    setSubmitLoading(true);
    try {
      const { error } = await supabase
        .from('customer_issues')
        .insert({
          user_id: activeUserId,
          issue_type: issueType,
          description: description.trim() || `Issue raised: ${issueType}`,
          status: 'Pending',
          created_at: new Date()
        });

      if (error) throw error;

      setMessage('Support ticket raised successfully! Our team will review it shortly.');
      setDescription('');
      await fetchTickets();
    } catch (err) {
      setError(err.message || 'Error raising support ticket.');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <LifeBuoy size={28} style={{ color: 'var(--primary)' }} /> Customer Support Helpdesk
        </h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Submit complaints regarding packaging, missing inventory counts, or invoicing details.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '32px',
        alignItems: 'start'
      }}>
        {/* Left Side: Create Support Ticket Form */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '16px' }}>Raise a Support Ticket</h3>
          
          <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {error && (
              <div style={{ backgroundColor: 'var(--error-light)', color: 'var(--error)', padding: '12px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '600' }}>
                {error}
              </div>
            )}
            {message && (
              <div style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)', padding: '12px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '600' }}>
                {message}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Nature of Complaint / Issue Type</label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="form-control"
                required
              >
                <option value="Missing Item">Missing Item</option>
                <option value="Item Expired">Item Expired</option>
                <option value="Item Damaged">Item Damaged</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Detailed Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="form-control"
                rows="5"
                placeholder="Please describe what happened, order references, and specific SKU counts..."
                style={{ resize: 'vertical', minHeight: '120px' }}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitLoading}>
              {submitLoading ? 'Submitting Ticket...' : 'File Complaint Ticket'}
            </button>
          </form>
        </div>

        {/* Right Side: Historical Log List */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '16px' }}>Ticket History Log</h3>
          
          {loading ? (
            <div className="skeleton" style={{ height: '200px' }}></div>
          ) : tickets.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <MessageSquare size={32} style={{ margin: '0 auto 12px auto', color: 'var(--text-muted)' }} />
              No support requests raised yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {tickets.map((t) => {
                const dateStr = new Date(t.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
                return (
                  <div key={t.id} style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-card)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    <div className="flex-between">
                      <strong style={{ fontSize: '0.95rem', color: 'var(--secondary)' }}>{t.issue_type}</strong>
                      <span className={`badge ${
                        t.status === 'Resolved' ? 'badge-success' :
                        t.status === 'In Progress' ? 'badge-primary' : 'badge-warning'
                      }`} style={{ fontSize: '0.7rem', padding: '4px 8px' }}>
                        {t.status}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: '4px 0', lineHeight: '1.4' }}>
                      {t.description}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      <Calendar size={12} /> Filed on {dateStr}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
