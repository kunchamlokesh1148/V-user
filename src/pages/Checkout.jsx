import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import { ArrowLeft, MapPin, CreditCard, ShieldCheck, ShoppingCart, CheckCircle } from 'lucide-react';

export const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Construct readable address string
  const formattedAddress = profile 
    ? `${profile.address}, ${profile.city}, ${profile.state} - ${profile.pincode}`
    : 'No address configured. Please update your profile.';

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setError('');
    setLoading(true);

    const activeUserId = user?.id || profile?.id || '17d5e0bb-acf9-439d-bbff-bc6e9e66eecc';

    try {
      // 1. Save order into Supabase orders table
      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert({
          user_id: activeUserId,
          status: 'pending',
          total_amount: cartTotal,
          delivery_address: formattedAddress,
          payment_method: 'Cash on Delivery'
        })
        .select()
        .single();

      if (orderErr) {
        console.error('Supabase error inserting into orders table:', orderErr);
        throw orderErr;
      }

      // 2. Save products into order_items table
      const orderItemsPayload = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.product?.price || 0
      }));

      const { error: itemsErr } = await supabase
        .from('order_items')
        .insert(orderItemsPayload);

      if (itemsErr) throw itemsErr;

      // 3. Reduce product stock after successful order placement
      for (const item of cartItems) {
        if (item.product) {
          const currentStock = item.product.stock || 0;
          const newStock = Math.max(0, currentStock - item.quantity);
          
          const { error: stockErr } = await supabase
            .from('products')
            .update({ stock: newStock })
            .eq('id', item.product_id);

          if (stockErr) {
            console.error(`Failed to reduce stock for product ${item.product_id}:`, stockErr.message);
          }
        }
      }

      // 4. Empty cart after placing order
      await clearCart();

      // Show success screen and redirect
      setSuccess(true);
      setTimeout(() => {
        navigate('/orders');
      }, 2000);

    } catch (err) {
      console.error('Error placing order:', err);
      setError(err.message || 'Failed to place order. Please try again.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '65vh',
        padding: '20px'
      }}>
        <div 
          className="card text-center order-success-card" 
          style={{ 
            maxWidth: '520px', 
            padding: '48px 36px', 
            borderRadius: '28px',
            border: '2px solid #10b981',
            backgroundColor: '#ffffff'
          }}
        >
          <div className="order-success-check" style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: '#ecfdf5',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px auto',
            boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.4)'
          }}>
            <CheckCircle size={48} />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '8px', color: '#0f172a' }}>
            🎉 Order Placed Successfully!
          </h2>
          <p style={{ color: '#475569', marginBottom: '28px', fontSize: '0.95rem', lineHeight: '1.5' }}>
            Your wholesale request has been recorded. Navigating to your tracking dashboard...
          </p>
          <div style={{
            width: '100%',
            height: '6px',
            backgroundColor: '#e2e8f0',
            borderRadius: '100px',
            overflow: 'hidden'
          }}>
            <div className="order-success-bar" style={{
              height: '100%',
              backgroundColor: '#10b981',
              borderRadius: '100px'
            }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="card text-center" style={{ padding: '60px 40px', maxWidth: '500px', margin: '0 auto' }}>
        <h2>No Items to Checkout</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>
          Your cart is currently empty.
        </p>
        <Link to="/products" className="btn btn-primary">Browse Catalog</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div>
        <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontWeight: '500' }}>
          <ArrowLeft size={16} /> Back to Cart
        </Link>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: '32px',
        alignItems: 'start'
      }} className="checkout-grid">
        {/* Checkout Forms */}
        <div className="card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
            Wholesale Checkout
          </h2>

          {error && (
            <div style={{
              backgroundColor: 'var(--error-light)',
              color: 'var(--error)',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem'
            }}>
              {error}
            </div>
          )}

          {/* Delivery Address Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)' }}>
              <MapPin size={20} style={{ color: 'var(--primary)' }} /> Delivery Address
            </h3>
            <div className="card" style={{ padding: '16px', backgroundColor: 'var(--bg-main)', borderStyle: 'dashed' }}>
              <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>
                {profile?.company_name || 'Business Partner'}
              </strong>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                {formattedAddress}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Contact: {profile?.full_name} • Phone: {profile?.phone || profile?.mobile_number}
              </div>
            </div>
            <Link to="/profile" style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600', alignSelf: 'flex-start' }}>
              Edit Shipping Address in Profile
            </Link>
          </div>

          {/* Payment Method Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)' }}>
              <CreditCard size={20} style={{ color: 'var(--primary)' }} /> Payment Options
            </h3>
            <div className="card" style={{
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '2px solid var(--primary)',
              backgroundColor: 'var(--primary-light)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="radio"
                  id="cod"
                  name="payment"
                  checked
                  disabled
                  style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                />
                <div>
                  <label htmlFor="cod" style={{ fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer' }}>
                    Cash on Delivery (COD)
                  </label>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Pay in cash or business cheque upon warehouse delivery validation
                  </span>
                </div>
              </div>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              * Cash on Delivery is currently the only enabled wholesale payment method.
            </span>
          </div>

          {/* Action Button */}
          <button
            onClick={handlePlaceOrder}
            className="btn btn-primary btn-lg w-full"
            style={{ padding: '14px', fontSize: '1rem', fontWeight: '700' }}
            disabled={loading}
          >
            {loading ? 'Processing Order...' : `Confirm & Place Order (₹${Number(cartTotal).toFixed(2)})`}
          </button>
        </div>

        {/* Sidebar Summary */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card">
            <h3 style={{ fontSize: '1.125rem', fontWeight: '700', borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '16px' }}>
              Order Items ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '240px', overflowY: 'auto', paddingRight: '4px', marginBottom: '16px' }}>
              {cartItems.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '600', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {item.product?.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Qty: {item.quantity} • ₹{item.product?.price ? Number(item.product.price).toFixed(2) : '0.00'} each
                    </span>
                  </div>
                  <span style={{ fontWeight: '700', flexShrink: 0 }}>
                    ₹{(Number(item.product?.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '16px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.875rem' }}>
              <div className="flex-between">
                <span style={{ color: 'var(--text-secondary)' }}>Items Subtotal</span>
                <span>₹{Number(cartTotal).toFixed(2)}</span>
              </div>
              <div className="flex-between">
                <span style={{ color: 'var(--text-secondary)' }}>Est. Freight Shipping</span>
                <span style={{ color: 'var(--success)', fontWeight: '600' }}>FREE</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '8px 0' }} />
              <div className="flex-between" style={{ fontSize: '1.125rem', fontWeight: '800', color: 'var(--secondary)' }}>
                <span>Order Total</span>
                <span>₹{Number(cartTotal).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', backgroundColor: 'var(--bg-main)' }}>
            <ShieldCheck size={24} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Invoices will be generated with VAT details corresponding to your verified business profile registration.
            </div>
          </div>
        </aside>
      </div>

    </div>
  );
};
