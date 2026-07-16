import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--secondary)',
      color: '#cbd5e1',
      padding: '60px 0 30px 0',
      marginTop: 'auto',
      borderTop: '1px solid var(--border)'
    }}>
      <div className="container">
        <div className="grid grid-4" style={{ marginBottom: '40px' }}>
          {/* Logo & Intro */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                backgroundColor: 'var(--primary)',
                color: '#fff',
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800'
              }}>
                W
              </div>
              <span style={{ fontWeight: '800', fontSize: '1.2rem', color: '#fff', fontFamily: 'var(--font-heading)' }}>
                EnterpriseWholesale
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.6' }}>
              Premium B2B wholesale ordering platform for bulk buyers, retailers, and enterprise procurement partners.
            </p>
          </div>

          {/* Quick Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '600' }}>Explore Shop</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
              <li><Link to="/products" style={{ color: '#94a3b8' }}>All Products</Link></li>
              <li><Link to="/products?category=grocery" style={{ color: '#94a3b8' }}>Grocery & Staples</Link></li>
              <li><Link to="/products?category=beverages" style={{ color: '#94a3b8' }}>Beverages & Drinks</Link></li>
              <li><Link to="/products?category=packaged" style={{ color: '#94a3b8' }}>Packaged Snacks</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '600' }}>Wholesale Services</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
              <li><Link to="/profile" style={{ color: '#94a3b8' }}>Business Profile</Link></li>
              <li><Link to="/orders" style={{ color: '#94a3b8' }}>Bulk Order Sheets</Link></li>
              <li><a href="#" style={{ color: '#94a3b8' }}>Corporate Accounts</a></li>
              <li><a href="#" style={{ color: '#94a3b8' }}>Credit Accounts</a></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '600' }}>Get In Touch</h4>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.6' }}>
              Have questions about wholesale accounts or minimum order quantities?
            </p>
            <p style={{ fontSize: '0.875rem', color: '#fff', fontWeight: '600' }}>
              support@wholesale-portal.com
            </p>
          </div>
        </div>

        {/* Bottom Banner */}
        <div style={{
          borderTop: '1px solid #334155',
          paddingTop: '30px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          fontSize: '0.75rem',
          color: '#64748b'
        }}>
          <p>© {new Date().getFullYear()} EnterpriseWholesale. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <a href="#" style={{ color: '#64748b' }}>Privacy Policy</a>
            <a href="#" style={{ color: '#64748b' }}>Terms of Sale</a>
            <a href="#" style={{ color: '#64748b' }}>Tax Invoices</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
