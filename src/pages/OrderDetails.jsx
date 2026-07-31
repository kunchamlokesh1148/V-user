import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ArrowLeft, Clock, MapPin, CreditCard, Package, Phone, Truck } from 'lucide-react';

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

export const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrderDetails = async () => {
    try {
      const { data: orderData, error: orderErr } = await supabase
        .from('orders')
        .select('*, delivery_staff(*)')
        .eq('id', id)
        .single();

      if (orderErr) throw orderErr;
      setOrder(orderData);

      const { data: itemsData, error: itemsErr } = await supabase
        .from('order_items')
        .select('*, products(*)')
        .eq('order_id', id);

      if (itemsErr) throw itemsErr;
      setOrderItems(itemsData || []);
    } catch (err) {
      console.error('Error fetching order details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchOrderDetails();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const channel = supabase
      .channel(`order-details-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${id}`
        },
        async (payload) => {
          console.log('Realtime order update received:', payload);
          // Refetch to get populated delivery staff joining
          await fetchOrderDetails();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-lg)' }}></div>;
  }

  if (!order) {
    return (
      <div className="card text-center" style={{ padding: '60px 40px' }}>
        <h2>Order Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>
          This order does not exist or you do not have permission to view it.
        </p>
        <Link to="/orders" className="btn btn-primary">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      <div>
        <Link to="/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontWeight: '500' }}>
          <ArrowLeft size={16} /> Back to Order History
        </Link>
      </div>

      {/* Main Order Meta Header */}
      <div className="card" style={{ padding: '24px' }}>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Order Reference ID</span>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '4px' }}>
              #{order.id}
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Placed on {new Date(order.created_at).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Status</span>
            {(() => {
              const style = getStatusBadgeStyle(order.status);
              return (
                <span style={{
                  padding: '8px 18px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.875rem',
                  fontWeight: '700',
                  display: 'inline-block',
                  backgroundColor: style.backgroundColor,
                  color: style.color
                }}>
                  {style.label}
                </span>
              );
            })()}
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        gap: '32px',
        alignItems: 'start'
      }}>
        {/* Purchased Items List Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '700', padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
            Purchased Products
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '14px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Item</th>
                  <th style={{ padding: '14px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Price</th>
                  <th style={{ padding: '14px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', textAlign: 'center' }}>Quantity</th>
                  <th style={{ padding: '14px 24px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {orderItems.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '16px 24px', fontWeight: '600', fontSize: '0.875rem' }}>
                      {item.products?.name || 'Catalog Product'}
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '0.875rem' }}>
                      ₹{item.price ? Number(item.price).toFixed(2) : '0.00'}
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '0.875rem', textAlign: 'center', fontWeight: '600' }}>
                      {item.quantity}
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '0.875rem', fontWeight: '700', textAlign: 'right' }}>
                      ₹{(Number(item.price || 0) * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar Info Summary */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Cost Summary */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={18} style={{ color: 'var(--primary)' }} /> Billing Summary
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.875rem' }}>
              <div className="flex-between">
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span style={{ fontWeight: '600' }}>₹{order.total_amount ? Number(order.total_amount).toFixed(2) : '0.00'}</span>
              </div>
              <div className="flex-between">
                <span style={{ color: 'var(--text-secondary)' }}>Freight Delivery</span>
                <span style={{ color: 'var(--success)', fontWeight: '600' }}>FREE</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)' }} />
              <div className="flex-between" style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--secondary)' }}>
                <span>Paid Total</span>
                <span>₹{order.total_amount ? Number(order.total_amount).toFixed(2) : '0.00'}</span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} style={{ color: 'var(--primary)' }} /> Shipping Info
            </h4>
            <div style={{ fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div><strong>Deliver to:</strong></div>
              <div style={{ color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                {order.delivery_address || 'No delivery address recorded.'}
              </div>
            </div>
          </div>

          {/* Assigned Delivery Partner Details */}
          {order.delivery_staff && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Truck size={18} style={{ color: 'var(--primary)' }} /> Delivery Partner
              </h4>
              <div style={{
                fontSize: '0.875rem',
                backgroundColor: 'var(--bg-main)',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ fontWeight: '700', color: 'var(--secondary)' }}>
                  {order.delivery_staff.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                  <Phone size={14} /> {order.delivery_staff.phone}
                </div>
                {order.delivery_staff.vehicle_number && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                    <Truck size={14} /> {order.delivery_staff.vehicle_number}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

    </div>
  );
};
