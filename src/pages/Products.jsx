import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useCart } from '../context/CartContext';
import { Filter, Search, ShoppingCart } from 'lucide-react';

export const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { cartItems, addToCart, updateQuantity } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = async (product, quantity) => {
    await addToCart(product, quantity);
  };

  const categoryFilter = searchParams.get('category');
  const searchFilter = searchParams.get('search');

  useEffect(() => {
    const fetchFiltersAndProducts = async () => {
      setLoading(true);
      try {
        const { data: catData } = await supabase.from('categories').select('*');
        if (catData) setCategories(catData);

        let query = supabase
          .from('products')
          .select('*, categories(name)')
          .eq('status', true); // Show only active products!

        if (categoryFilter) {
          query = query.eq('category_id', categoryFilter);
        }

        if (searchFilter) {
          query = query.ilike('name', `%${searchFilter}%`);
        }

        const { data: prodData, error } = await query;
        if (!error && prodData) {
          setProducts(prodData);
        }
      } catch (err) {
        console.error('Error loading products list:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFiltersAndProducts();
  }, [categoryFilter, searchFilter]);

  const handleCategorySelect = (catId) => {
    const params = new URLSearchParams(searchParams);
    if (catId) {
      params.set('category', catId);
    } else {
      params.delete('category');
    }
    setSearchParams(params);
  };

  return (
    <div style={{ display: 'flex', gap: '32px' }}>
      
      {/* Sidebar Filters */}
      <aside style={{ width: '240px', flexShrink: 0 }} className="products-sidebar">
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
            <Filter size={18} />
            <h3 style={{ fontSize: '1.125rem', fontWeight: '700' }}>Departments</h3>
          </div>

          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={() => handleCategorySelect(null)}
                className="btn-text"
                style={{
                  textAlign: 'left',
                  fontWeight: !categoryFilter ? '700' : '400',
                  color: !categoryFilter ? 'var(--primary)' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                All Departments
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className="btn-text"
                  style={{
                    textAlign: 'left',
                    fontWeight: categoryFilter === cat.id ? '700' : '400',
                    color: categoryFilter === cat.id ? 'var(--primary)' : 'var(--text-secondary)',
                    cursor: 'pointer'
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Product Listings Panel */}
      <div style={{ flex: 1 }}>
        <div className="page-header" style={{ marginBottom: '24px' }}>
          <div>
            <h1 className="page-title" style={{ fontSize: '1.75rem' }}>
              {searchFilter ? `Search Results for "${searchFilter}"` : 'Wholesale Catalog'}
            </h1>
            <p className="page-subtitle" style={{ fontSize: '0.875rem' }}>
              Showing {products.length} products
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-3" style={{ gap: '24px' }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton" style={{ height: '320px', borderRadius: 'var(--radius-lg)' }}></div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="card text-center" style={{ padding: '60px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '8px' }}>
              No products found matching your criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-3" style={{ gap: '24px' }}>
            {products.map((product) => {
              const inStock = product.stock > 0;
              const cartItem = cartItems.find(item => item.product_id === product.id);
              return (
                <div key={product.id} className="card card-hover" style={{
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
                        onClick={() => handleAddToCart(product, 1)}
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
            })}
          </div>
        )}
      </div>

    </div>
  );
};
