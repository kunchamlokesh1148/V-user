import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';
import { Package, Clock, Eye } from 'lucide-react';

const getStatusBadgeStyle = (status) => {
  const s = (status || 'pending').toLowerCase();
  if (s === 'delivered') {
    return {
      backgroundColor: 'var(--success-light)',
      color: 'var(--success)',
      label: 'Delivered'
    };
  }
  if (s === 'cancelled') {
    return {
      backgroundColor: 'var(--error-light)',
      color: 'var(--error)',
      label: 'Cancelled'
    };
  }
  if (s === 'accepted') {
    return {
      backgroundColor: 'var(--info-light)',
      color: 'var(--info)',
      label: 'Accepted'
    };
  }
  if (s === 'packed') {
    return {
      backgroundColor: '#eef2ff',
      color: '#4f46e5',
      label: 'Packed'
    };
  }
  if (s === 'out for delivery') {
    return {
      backgroundColor: '#e0f2fe',
      color: '#0284c7',
      label: 'Out For Delivery'
    };
  }
  return {
    backgroundColor: 'var(--warning-light)',
    color: 'var(--warning)',
    label: status === 'pending' ? 'Placed / Pending' : (status || 'Placed')
  };
};

export const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchOrders = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setOrders(data);
      }
    } catch (err) {
      console.error('Error fetching customer orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchOrders();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('user-orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('Realtime update to user order:', payload);
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (loading) {
    return <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }}></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Order History</h1>
          <p className="page-subtitle">Track your recent wholesale purchase shipments</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="card text-center" style={{ padding: '60px 40px', maxWidth: '500px', margin: '0 auto' }}>
          <Package size={48} style={{ margin: '0 auto', color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3>No Orders Found</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 24px 0', fontSize: '0.875rem' }}>
            You haven't placed any wholesale orders yet.
          </p>
          <Link to="/products" className="btn btn-primary">Catalog</Link>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Order ID</th>
                  <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Date Placed</th>
                  <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Status</th>
                  <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Amount</th>
                  <th style={{ padding: '16px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '16px 24px', fontWeight: '600', fontSize: '0.875rem' }}>
                      #{order.id}
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      {(() => {
                        const style = getStatusBadgeStyle(order.status);
                        return (
                          <span style={{
                            padding: '6px 14px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            display: 'inline-block',
                            backgroundColor: style.backgroundColor,
                            color: style.color
                          }}>
                            {style.label}
                          </span>
                        );
                      })()}
                    </td>
                    <td style={{ padding: '16px 24px', fontWeight: '700', fontSize: '0.875rem' }}>
                      ₹{order.total_amount ? Number(order.total_amount).toFixed(2) : '0.00'}
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', gap: '6px' }}>
                        <Eye size={14} /> View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
