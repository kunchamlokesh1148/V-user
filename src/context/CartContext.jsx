import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../supabaseClient';

const CartContext = createContext({});

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cart')
        .select('*, product:products(*)')
        .eq('user_id', user.id);
      
      if (error) throw error;
      setCartItems(data || []);
    } catch (err) {
      console.error('Error fetching cart:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Sync / Merge Cart when user changes
  useEffect(() => {
    if (user) {
      const syncCart = async () => {
        setLoading(true);
        try {
          // If guest items exist, merge them into Supabase
          if (cartItems.length > 0) {
            console.log('Merging local items into Supabase cart...');
            for (const item of cartItems) {
              if (item.product) {
                // Check if item exists in DB cart
                const { data: dbItems } = await supabase
                  .from('cart')
                  .select('*')
                  .eq('user_id', user.id)
                  .eq('product_id', item.product_id);

                if (dbItems && dbItems.length > 0) {
                  // Update qty
                  await supabase
                    .from('cart')
                    .update({ quantity: dbItems[0].quantity + item.quantity })
                    .eq('id', dbItems[0].id);
                } else {
                  // Insert new
                  await supabase
                    .from('cart')
                    .insert({
                      user_id: user.id,
                      product_id: item.product_id,
                      quantity: item.quantity
                    });
                }
              }
            }
          }
          await fetchCart();
        } catch (err) {
          console.error('Error merging cart:', err.message);
        } finally {
          setLoading(false);
        }
      };

      syncCart();
    } else {
      setCartItems([]);
    }
  }, [user]);

  const addToCart = async (product, quantity = 1) => {
    if (!user) {
      // Local guest cart
      setCartItems(prev => {
        const existing = prev.find(item => item.product_id === product.id);
        if (existing) {
          return prev.map(item =>
            item.product_id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          product_id: product.id,
          quantity,
          product
        }];
      });
      return;
    }

    // Logged in: Sync with Supabase
    try {
      const { data: existingItems, error: fetchErr } = await supabase
        .from('cart')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', product.id);

      if (fetchErr) throw fetchErr;

      if (existingItems && existingItems.length > 0) {
        const item = existingItems[0];
        const newQty = item.quantity + quantity;
        const { error: updateErr } = await supabase
          .from('cart')
          .update({ quantity: newQty })
          .eq('id', item.id);
        
        if (updateErr) throw updateErr;
      } else {
        const { error: insertErr } = await supabase
          .from('cart')
          .insert({
            user_id: user.id,
            product_id: product.id,
            quantity
          });
        
        if (insertErr) throw insertErr;
      }

      await fetchCart();
    } catch (err) {
      console.error('Error adding to Supabase cart:', err.message);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    if (!user) {
      setCartItems(prev =>
        prev.map(item => (item.id === itemId ? { ...item, quantity } : item))
      );
      return;
    }

    try {
      const { error } = await supabase
        .from('cart')
        .update({ quantity })
        .eq('id', itemId)
        .eq('user_id', user.id);

      if (error) throw error;
      await fetchCart();
    } catch (err) {
      console.error('Error updating cart item quantity:', err.message);
    }
  };

  const removeFromCart = async (itemId) => {
    if (!user) {
      setCartItems(prev => prev.filter(item => item.id !== itemId));
      return;
    }

    try {
      const { error } = await supabase
        .from('cart')
        .delete()
        .eq('id', itemId)
        .eq('user_id', user.id);

      if (error) throw error;
      await fetchCart();
    } catch (err) {
      console.error('Error removing from cart:', err.message);
    }
  };

  const clearCart = async () => {
    if (!user) {
      setCartItems([]);
      return;
    }

    try {
      const { error } = await supabase
        .from('cart')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;
      setCartItems([]);
    } catch (err) {
      console.error('Error clearing cart:', err.message);
    }
  };

  const cartTotal = cartItems.reduce((sum, item) => {
    const price = item.product?.price || 0;
    return sum + price * item.quantity;
  }, 0);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        cartCount,
        fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
