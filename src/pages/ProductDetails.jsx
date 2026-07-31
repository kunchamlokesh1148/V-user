import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useCart } from '../context/CartContext';
import { ArrowLeft, ShoppingCart, Plus, Minus, ShieldCheck, RefreshCw } from 'lucide-react';

export const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, categories(name)')
          .eq('id', id)
          .single();

        if (error) throw error;
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      // Optional toast alert or direct navigation to Cart
      navigate('/cart');
    }
  };

  if (loading) {
    return <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-lg)' }}></div>;
  }

  if (!product) {
    return (
      <div className="card text-center" style={{ padding: '60px 40px' }}>
        <h2>Product Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>
          The product you are trying to view does not exist or has been deleted.
        </p>
        <Link to="/products" className="btn btn-primary">Back to Catalog</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Back Link */}
      <div>
        <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontWeight: '500' }}>
          <ArrowLeft size={16} /> Back to Wholesale Catalog
        </Link>
      </div>

      {/* Main product view grid */}
      <div className="grid grid-2" style={{ gap: '48px', alignItems: 'start' }}>
        {/* Left Side: Product Image */}
        <div className="card" style={{
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
          minHeight: '360px'
        }}>
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }}
            />
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>No product image available</div>
          )}
        </div>

        {/* Right Side: Product Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: '600', textTransform: 'uppercase' }}>
                {product.categories?.name || 'Department Item'}
              </span>
              {product.brand && (
                <>
                  <span style={{ color: 'var(--text-muted)' }}>•</span>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: '700' }}>
                    {product.brand}
                  </span>
                </>
              )}
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: '800', margin: '4px 0 8px 0', lineHeight: '1.2' }}>
              {product.name}
            </h1>
            <div style={{ display: 'flex', gap: '16px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <span>Status: <strong style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--error)' }}>
                {product.stock > 0 ? `In Stock (${product.stock} ${product.wholesale_unit === 'Piece' ? 'Piece' : `${product.wholesale_unit}(s)`})` : 'Out of Stock'}
              </strong></span>
            </div>
          </div>

          <div style={{
            backgroundColor: 'var(--primary-light)',
            padding: '20px',
            borderRadius: 'var(--radius-lg)',
            borderLeft: '4px solid var(--primary)'
          }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: '600' }}>Wholesale Price</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--secondary)' }}>
                ₹{product.price ? Number(product.price).toFixed(2) : '0.00'}
              </span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                per {product.wholesale_unit === 'Piece' ? 'Piece' : `${product.wholesale_unit} of ${product.unit_pieces || 1}`}
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '4px' }}>
              * Bulk shipping and tax rates applied at checkout.
            </p>
          </div>

          {/* Add to Cart Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: '600' }}>Quantity</h4>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-card)'
              }}>
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="btn btn-outline"
                  style={{ border: 'none', borderRadius: '0', padding: '10px 14px' }}
                >
                  <Minus size={16} />
                </button>
                <span style={{ padding: '0 16px', fontWeight: '600', minWidth: '40px', textAlign: 'center' }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="btn btn-outline"
                  style={{ border: 'none', borderRadius: '0', padding: '10px 14px' }}
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="btn btn-primary btn-lg"
                style={{ flex: 1, display: 'flex', gap: '10px' }}
                disabled={product.stock <= 0}
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          </div>

          {/* Logistics / Trust Flags */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px',
            borderTop: '1px solid var(--border)',
            paddingTop: '24px'
          }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <ShieldCheck size={20} style={{ color: 'var(--success)' }} />
              <div>
                <h5 style={{ fontSize: '0.875rem', fontWeight: '700' }}>Direct Source</h5>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Verified supplier warehouse certificate</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <RefreshCw size={20} style={{ color: 'var(--primary)' }} />
              <div>
                <h5 style={{ fontSize: '0.875rem', fontWeight: '700' }}>Return Guarantee</h5>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Easy claims within 7 days of unloading</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description Tab Section */}
      <section className="card" style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '16px' }}>
          Product Information
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <p style={{ fontSize: '0.925rem', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
            {product.description || 'No description available for this catalog product.'}
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '12px 0', fontWeight: '600', color: 'var(--text-secondary)', width: '200px' }}>Department</td>
                <td style={{ padding: '12px 0' }}>{product.categories?.name || 'Wholesale'}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '12px 0', fontWeight: '600', color: 'var(--text-secondary)' }}>Stock Available</td>
                <td style={{ padding: '12px 0' }}>{product.stock} units</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '12px 0', fontWeight: '600', color: 'var(--text-secondary)' }}>Product SKU ID</td>
                <td style={{ padding: '12px 0' }}>{product.sku || 'Unassigned'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
