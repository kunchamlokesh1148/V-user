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
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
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
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

// Reusable Product Card Component
const ProductCard = ({ product, onAdd }) => {
  const handleAdd = () => {
    onAdd(product, 1);
  };

  const inStock = product.stock > 0;

  return (
    <div className="product-card-premium">
      {/* Image & Badges Container */}
      <div style={{
        height: '200px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        border: '1px solid #f1f3f7',
        marginBottom: '16px'
      }}>
        {/* Brand Badge */}
        {product.brand && (
          <span style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            backgroundColor: '#c07a00',
            color: '#ffffff',
            fontSize: '0.75rem',
            fontWeight: '700',
            padding: '4px 12px',
            borderRadius: '12px',
            textTransform: 'capitalize',
            zIndex: 2
          }}>
            {product.brand}
          </span>
        )}

        {/* Stock Badge */}
        <span style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          backgroundColor: inStock ? '#00a676' : '#f25c54',
          color: '#ffffff',
          fontSize: '0.75rem',
          fontWeight: '700',
          padding: '4px 12px',
          borderRadius: '12px',
          zIndex: 2
        }}>
          {inStock ? 'In Stock' : 'Out Of Stock'}
        </span>

        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }}
          />
        ) : (
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>No Image</span>
        )}
      </div>

      {/* Name */}
      <h3 style={{
        fontSize: '1.1rem',
        fontWeight: '800',
        color: '#1e293b',
        margin: '0 0 6px 0',
        textTransform: 'capitalize',
        lineHeight: '1.4'
      }}>
        <Link to={`/products/${product.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
          {product.name}
        </Link>
      </h3>

      {/* Packaging Description */}
      <div style={{
        fontSize: '0.9rem',
        color: '#94a3b8',
        fontWeight: '600',
        marginBottom: '16px'
      }}>
        {product.wholesale_unit === 'Piece' ? '1 Piece' : `${product.wholesale_unit} of ${product.unit_pieces || 1}`}
      </div>

      {/* Price Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: '16px',
        marginTop: 'auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
          <span style={{
            fontSize: '1.4rem',
            fontWeight: '900',
            color: '#00a676'
          }}>
            ₹{product.price ? product.price.toFixed(0) : '0'}
          </span>
          <span style={{
            fontSize: '0.7rem',
            fontWeight: '700',
            color: '#94a3b8',
            letterSpacing: '0.5px'
          }}>
            WHOLESALE
          </span>
        </div>

        {product.mrp && (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', fontSize: '0.8rem', fontWeight: '700', color: '#94a3b8' }}>
            <span>MRP</span>
            <span style={{ textDecoration: 'line-through', color: '#f25c54' }}>
              ₹{product.mrp.toFixed(0)}
            </span>
          </div>
        )}
      </div>

      {/* Description Preview (Only if exists and fits) */}
      {product.description && (
        <p style={{
          fontSize: '0.8rem',
          color: '#64748b',
          margin: '0 0 16px 0',
          lineHeight: '1.4',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          minHeight: '36px'
        }}>
          {product.description}
        </p>
      )}

      {/* Add To Cart Button */}
      {inStock ? (
        <button
          onClick={handleAdd}
          className="btn-add-cart-premium"
        >
          <span>+ Add to Cart</span>
        </button>
      ) : (
        <button
          disabled
          style={{
            width: '100%',
            backgroundColor: '#f1f5f9',
            color: '#94a3b8',
            border: 'none',
            borderRadius: '100px',
            padding: '12px',
            fontSize: '0.95rem',
            fontWeight: '800',
            cursor: 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          Out of Stock
        </button>
      )}
    </div>
  );
};
