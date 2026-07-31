import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package, Search, Menu, X, ChevronDown, LifeBuoy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

import { GetHelpModal } from './GetHelpModal';

export const Navbar = () => {
  const { user, profile, signOut } = useAuth();
  const { cartCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="navbar-header" style={{
      backgroundColor: 'var(--bg-card)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      height: 'var(--header-height)'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '100%'
      }}>
        {/* Mobile menu button */}
        <button 
          className="btn btn-icon btn-outline mobile-menu-btn" 
          style={{ border: 'none' }}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          id="mobile-menu-toggle"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            backgroundColor: 'var(--primary)',
            color: '#fff',
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            fontWeight: '800',
            fontFamily: 'var(--font-heading)'
          }}>
            W
          </div>
          <div>
            <span style={{ fontWeight: '800', fontSize: '1.25rem', fontFamily: 'var(--font-heading)', color: 'var(--secondary)' }}>
              <span className="brand-text-enterprise">Enterprise</span><span style={{ color: 'var(--primary)' }}>Wholesale</span>
            </span>
          </div>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} style={{
          display: 'flex',
          flex: '0 1 500px',
          margin: '0 24px',
          position: 'relative'
        }} className="navbar-search-form">
          <input
            type="text"
            placeholder="Search products, brands, SKUs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-control"
            style={{ paddingLeft: '44px', borderRadius: 'var(--radius-full)' }}
          />
          <Search size={18} style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
        </form>

        {/* Action Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '20px' }} className="navbar-nav">
          <Link to="/products" style={{ fontWeight: '500', color: 'var(--text-secondary)' }} className="nav-link desktop-only-link">
            Shop Items
          </Link>

          <button
            onClick={() => setIsHelpModalOpen(true)}
            style={{
              backgroundColor: '#ecfdf5',
              color: '#047857',
              border: '1px solid #a7f3d0',
              borderRadius: '100px',
              padding: '6px 14px',
              fontSize: '0.85rem',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <LifeBuoy size={16} /> Get Help
          </button>
          
          {/* Cart Icon */}
          <Link to="/cart" style={{ position: 'relative', display: 'flex', alignItems: 'center', color: 'var(--text-secondary)' }} className="nav-link-cart">
            <ShoppingCart size={24} />
            {cartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-8px',
                right: '-8px',
                backgroundColor: 'var(--accent)',
                color: '#fff',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                fontSize: '0.65rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700'
              }}>
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Auth Info / Dropdown */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)} 
                className="btn btn-outline"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '600',
                  fontSize: '0.875rem'
                }}>
                  {profile?.company_name?.[0] || profile?.full_name?.[0] || user.email[0].toUpperCase()}
                </div>
                <span style={{ fontSize: '0.875rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {profile?.company_name || 'My Account'}
                  <ChevronDown size={14} />
                </span>
              </button>
              
              {dropdownOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: '8px',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  width: '200px',
                  boxShadow: 'var(--shadow-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '8px 0',
                  zIndex: 200
                }}>
                  <Link 
                    to="/profile" 
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      padding: '10px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.875rem'
                    }}
                    className="dropdown-item"
                  >
                    <User size={16} /> Profile Details
                  </Link>
                  <Link 
                    to="/orders" 
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      padding: '10px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.875rem'
                    }}
                    className="dropdown-item"
                  >
                    <Package size={16} /> Order History
                  </Link>
                  <Link 
                    to="/support" 
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      padding: '10px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.875rem'
                    }}
                    className="dropdown-item"
                  >
                    <LifeBuoy size={16} /> Support Tickets
                  </Link>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />
                  <button 
                    onClick={() => {
                      setDropdownOpen(false);
                      handleLogout();
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      padding: '10px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.875rem',
                      color: 'var(--error)',
                      cursor: 'pointer',
                      width: '100%'
                    }}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to="/login" className="btn btn-outline btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}
        </nav>
      </div>

      {/* Mobile Menu panel */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: 'var(--header-height)',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'var(--bg-card)',
          padding: '24px',
          zIndex: 90,
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }} id="mobile-menu-panel">
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', position: 'relative' }}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '44px', width: '100%' }}
            />
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          </form>
          <Link to="/products" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Shop Items</Link>
          {user ? (
            <>
              <Link to="/profile" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Profile</Link>
              <Link to="/orders" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Orders</Link>
              <button className="btn btn-danger" onClick={() => { setMobileMenuOpen(false); handleLogout(); }}>Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
      {/* Get Help Modal Component */}
      <GetHelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
    </header>
  );
};
