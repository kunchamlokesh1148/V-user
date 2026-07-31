import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useCart } from '../context/CartContext';
import { ArrowRight, ShoppingBag, Truck, CreditCard, ShieldCheck, ShoppingCart, Search } from 'lucide-react';

export const Home = () => {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = async (product, quantity) => {
    await addToCart(product, quantity);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch categories from Supabase
        const { data: catData, error: catError } = await supabase
          .from('categories')
          .select('*')
          .limit(8);
        
        if (!catError && catData) {
          setCategories(catData);
        }

        // Fetch featured active products (fallback to top 4 active items)
        const { data: featData, error: featError } = await supabase
          .from('products')
          .select('*, categories(name)')
          .eq('status', true)
          .limit(4);

        if (!featError && featData) {
          setFeaturedProducts(featData);
        }

        // Fetch latest active products
        const { data: lateData, error: lateError } = await supabase
          .from('products')
          .select('*, categories(name)')
          .eq('status', true)
          .order('created_at', { ascending: false })
          .limit(8);

        if (!lateError && lateData) {
          setLatestProducts(lateData);
        }
      } catch (err) {
        console.error('Error fetching landing data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      
      {/* Search Bar - Blinkit/JioMart style banner section */}
      <section style={{
        background: 'linear-gradient(135deg, #008060 0%, #004d3a 100%)',
        borderRadius: 'var(--radius-lg)',
        color: '#fff',
        padding: '50px 32px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        minHeight: '260px'
      }}>
        <div style={{ maxWidth: '600px', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: '1.2', color: '#fff', fontFamily: 'var(--font-heading)' }}>
            Enterprise Wholesale Catalog
          </h1>
          <p style={{ fontSize: '1rem', opacity: 0.9 }}>
            Access exclusive business rates, volume tier discounts, and Net 30 invoices.
          </p>
          
          <form onSubmit={handleSearchSubmit} style={{
            display: 'flex',
            position: 'relative',
            width: '100%',
            marginTop: '10px'
          }}>
            <input
              type="text"
              placeholder="Search products, brands, SKUs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-control"
              style={{
                paddingLeft: '48px',
                height: '52px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                boxShadow: 'var(--shadow-lg)',
                fontSize: '1rem'
              }}
            />
            <Search size={22} style={{
              position: 'absolute',
              left: '18px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} />
            <button type="submit" className="btn btn-primary" style={{
              position: 'absolute',
              right: '6px',
              top: '6px',
              bottom: '6px',
              borderRadius: 'var(--radius-full)',
              padding: '0 24px',
              fontSize: '0.875rem'
            }}>
              Search
            </button>
          </form>
        </div>
        <div style={{
          position: 'absolute',
          right: '-50px',
          bottom: '-50px',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          backgroundColor: 'rgba(255,255,255,0.04)',
          zIndex: 1
        }}></div>
      </section>

      {/* Feature Icons Grid */}
      <section className="grid grid-4" style={{ gap: '20px' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
          <div style={{ color: 'var(--primary)', backgroundColor: 'var(--primary-light)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
            <Truck size={22} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '700' }}>Bulk Cargo Shipping</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Same day loading for pallets</p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
          <div style={{ color: 'var(--accent)', backgroundColor: 'var(--accent-light)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
            <CreditCard size={22} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '700' }}>Flexible Terms</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Net 30 invoice billing terms</p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
          <div style={{ color: 'var(--success)', backgroundColor: 'var(--success-light)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
            <ShieldCheck size={22} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '700' }}>Quality Assurance</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>100% genuine direct suppliers</p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
          <div style={{ color: 'var(--primary)', backgroundColor: 'var(--primary-light)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '700' }}>Wholesale Price Tiers</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Save more on larger volumes</p>
          </div>
        </div>
      </section>

      {/* Categories Department Scroller (JioMart style) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="flex-between">
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Shop by Department</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Select categories for quick browsing</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-6" style={{ gap: '16px' }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton" style={{ height: '120px', borderRadius: 'var(--radius-md)' }}></div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="card text-center" style={{ padding: '30px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No categories configured yet in database.</p>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            gap: '16px',
            overflowX: 'auto',
            paddingBottom: '8px'
          }} className="category-scroll-container">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="card card-hover text-center"
                style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: '140px',
                  flex: '0 0 auto'
                }}
              >
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '1rem',
                  overflow: 'hidden'
                }}>
                  {category.image_url ? (
                    <img src={category.image_url} alt={category.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    category.name[0]
                  )}
                </div>
                <span style={{ fontWeight: '600', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products Row */}
      {featuredProducts.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Featured Wholesale Deals</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>High demand products at discounted rates</p>
          </div>

          <div className="grid grid-4" style={{ gap: '20px' }}>
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Products Section */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '30px' }}>
        <div className="flex-between">
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Latest Arrivals</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Recently added bulk products in catalog</p>
          </div>
          <Link to="/products" className="btn btn-outline btn-sm">See Full Catalog</Link>
        </div>

        {loading ? (
          <div className="grid grid-4" style={{ gap: '20px' }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-md)' }}></div>
            ))}
          </div>
        ) : latestProducts.length === 0 ? (
          <div className="card text-center" style={{ padding: '40px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No products available in the catalog.</p>
          </div>
        ) : (
          <div className="grid grid-4" style={{ gap: '20px' }}>
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

// Reusable Product Card Component
const ProductCard = ({ product, onAdd }) => {
  const { cartItems, updateQuantity } = useCart();

  const handleAdd = () => {
    onAdd(product, 1);
  };

  const inStock = product.stock > 0;
  const cartItem = cartItems.find(item => item.product_id === product.id);

  return (
    <div className="card card-hover" style={{
      display: 'flex',
      flexDirection: 'column',
      padding: '16px',
      position: 'relative'
    }}>
      {/* Product Image */}
      <div style={{
        height: '160px',
        backgroundColor: '#f8fafc',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '12px',
        overflow: 'hidden',
        border: '1px solid var(--border-light)'
      }}>
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        ) : (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No Image</div>
        )}
      </div>

      {product.brand && (
        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
          {product.brand}
        </span>
      )}

      <h3 style={{ fontSize: '1rem', fontWeight: '800', margin: '4px 0 8px 0', minHeight: '40px', lineHeight: '1.3' }}>
        <Link to={`/products/${product.id}`} style={{ color: 'var(--secondary)' }}>
          {product.name}
        </Link>
      </h3>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', gap: '8px' }}>
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600', display: 'block', marginBottom: '2px' }}>
            {product.categories?.name || 'Department'}
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--secondary)' }}>
              ₹{product.price ? Number(product.price).toFixed(2) : '0.00'}
            </span>
            {product.mrp && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                MRP <span style={{ textDecoration: 'line-through', color: 'var(--error)' }}>₹{Number(product.mrp).toFixed(2)}</span>
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', fontWeight: 'normal', marginTop: '2px' }}>
            per {product.wholesale_unit === 'Piece' ? 'Piece' : `${product.wholesale_unit} of ${product.unit_pieces || 1}`}
          </span>
        </div>

        {cartItem ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--primary-light)',
            borderRadius: '100px',
            padding: '4px',
            gap: '8px',
            border: '1px solid rgba(0, 128, 96, 0.15)'
          }}>
            <button
              onClick={() => updateQuantity(cartItem.id, cartItem.quantity - 1)}
              style={{
                border: 'none',
                backgroundColor: '#ffffff',
                color: 'var(--primary)',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                fontWeight: '800',
                fontSize: '1.1rem'
              }}
            >
              -
            </button>
            <span style={{
              fontWeight: '800',
              color: 'var(--primary)',
              minWidth: '20px',
              textAlign: 'center',
              fontSize: '1rem'
            }}>
              {cartItem.quantity}
            </span>
            <button
              onClick={() => updateQuantity(cartItem.id, cartItem.quantity + 1)}
              style={{
                border: 'none',
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontWeight: '800',
                fontSize: '1.1rem'
              }}
            >
              +
            </button>
          </div>
        ) : (
          <button
            onClick={handleAdd}
            className="btn btn-primary btn-sm"
            style={{ padding: '8px 16px', borderRadius: '100px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '800' }}
            disabled={!inStock}
          >
            <span style={{ fontSize: '1.1rem', marginRight: '2px' }}>+</span> Add
          </button>
        )}
      </div>
    </div>
  );
};
