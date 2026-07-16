import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isProfileIncomplete, setIsProfileIncomplete] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
        
      if (error) {
        // PostgREST code for no rows returned: PGRST116
        if (error.code === 'PGRST116') {
          setProfile(null);
          setIsProfileIncomplete(true);
        } else {
          throw error;
        }
      } else {
        setProfile(data);
        // Verify that all required fields are present
        const incomplete = !data.full_name || 
                             !data.mobile_number || 
                             !data.address || 
                             !data.city || 
                             !data.state || 
                             !data.pincode;
        setIsProfileIncomplete(incomplete);
      }
    } catch (err) {
      console.error('Error fetching user profile:', err.message);
      // If error occurs, we assume it's incomplete to prevent bypassing
      setIsProfileIncomplete(true);
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        }
      } catch (err) {
        console.error('Error fetching session:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        setUser(session.user);
        await fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        setIsProfileIncomplete(false);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email, password, metadata = {}) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      });
      if (error) throw error;

      // Manually create profile row on register
      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([
            {
              id: data.user.id,
              full_name: metadata.full_name || '',
              company_name: metadata.company_name || '',
              mobile_number: metadata.mobile_number || metadata.phone || '',
              email: email,
              role: metadata.role || 'customer',
              created_at: new Date()
            }
          ]);
        if (profileError) console.error('Error creating profile row:', profileError.message);
      }

      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Error signing out:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login` // Users will follow email link back to login
      });
      if (error) throw error;
      return { error: null };
    } catch (err) {
      return { error: err };
    }
  };

  const value = {
    user,
    profile,
    isProfileIncomplete,
    loading,
    signUp,
    signIn,
    signOut,
    sendPasswordReset,
    refreshProfile: () => user && fetchProfile(user.id)
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
