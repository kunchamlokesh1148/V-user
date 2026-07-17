import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useCart } from '../context/CartContext';
import { Filter, Search, ShoppingCart } from 'lucide-react';

export const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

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
              return (
                <div key={product.id} className="product-card-premium">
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

                  {/* Description Preview */}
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
                      onClick={() => addToCart(product, 1)}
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
            })}
          </div>
        )}
      </div>

    </div>
  );
};
