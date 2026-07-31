import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';

export const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const handleCheckoutRedirect = () => {
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="card text-center" style={{ padding: '80px 40px', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          <ShoppingBag size={64} style={{ margin: '0 auto', opacity: 0.5 }} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '8px' }}>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.875rem' }}>
          Explore our wholesale catalog and add bulk items to your cart to checkout.
        </p>
        <Link to="/products" className="btn btn-primary">Browse Wholesale Catalog</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Wholesale Cart</h1>
          <p className="page-subtitle">Review your selected items and package sizes</p>
        </div>
        <button onClick={clearCart} className="btn btn-text" style={{ color: 'var(--error)' }}>
          Clear All Items
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 350px',
        gap: '32px',
        alignItems: 'start'
      }}>
        {/* Cart Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {cartItems.map((item) => (
            <div key={item.id} className="card" style={{
              display: 'flex',
              gap: '20px',
              padding: '16px',
              alignItems: 'center'
            }}>
              {/* Product Image */}
              <div style={{
                width: '90px',
                height: '90px',
                backgroundColor: '#f8fafc',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0
              }}>
                {item.product?.image ? (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No Image</div>
                )}
              </div>

              {/* Title & SKU */}
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '700' }}>
                  <Link to={`/products/${item.product_id}`} style={{ color: 'var(--secondary)' }}>
                    {item.product?.name}
                  </Link>
                </h3>
                {item.product?.brand && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: '600', marginTop: '2px' }}>
                    {item.product.brand}
                  </span>
                )}

                <div style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--primary)', marginTop: '4px' }}>
                  ₹{item.product?.price ? Number(item.product.price).toFixed(2) : '0.00'} / {item.product?.wholesale_unit === 'Piece' ? 'Piece' : `${item.product?.wholesale_unit} of ${item.product?.unit_pieces || 1}`}
                </div>
              </div>

              {/* Quantity Changer */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-card)',
                height: '40px'
              }}>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  style={{ border: 'none', background: 'none', padding: '0 12px', cursor: 'pointer' }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: '600', width: '32px', textAlign: 'center', fontSize: '0.875rem' }}>
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  style={{ border: 'none', background: 'none', padding: '0 12px', cursor: 'pointer' }}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Item Total Price */}
              <div style={{ width: '100px', textAlign: 'right', fontWeight: '800', fontSize: '1.125rem' }}>
                ₹{( Number(item.product?.price || 0) * item.quantity ).toFixed(2)}
              </div>

              {/* Remove Button */}
              <button
                onClick={() => removeFromCart(item.id)}
                className="btn btn-icon btn-text"
                style={{ color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Cart Sidebar Summary */}
        <aside className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
            Order Summary
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.875rem' }}>
            <div className="flex-between">
              <span style={{ color: 'var(--text-secondary)' }}>Items Subtotal</span>
              <span style={{ fontWeight: '600' }}>₹{Number(cartTotal).toFixed(2)}</span>
            </div>
            <div className="flex-between">
              <span style={{ color: 'var(--text-secondary)' }}>Est. Freight Shipping</span>
              <span style={{ color: 'var(--success)', fontWeight: '600' }}>FREE</span>
            </div>
            <div className="flex-between">
              <span style={{ color: 'var(--text-secondary)' }}>Tax (Est. VAT)</span>
              <span style={{ fontWeight: '600' }}>₹0.00</span>
            </div>
            
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />
            
            <div className="flex-between" style={{ fontSize: '1.125rem', fontWeight: '800', color: 'var(--secondary)' }}>
              <span>Grand Total</span>
              <span>₹{Number(cartTotal).toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckoutRedirect}
            className="btn btn-primary w-full"
            style={{ display: 'flex', gap: '8px', padding: '14px' }}
          >
            Checkout Account <ArrowRight size={18} />
          </button>
          
          <div className="text-center">
            <Link to="/products" style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}>
              Add more products
            </Link>
          </div>
        </aside>
      </div>

    </div>
  );
};
