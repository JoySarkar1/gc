import React, { useContext, useState, useEffect, useCallback, createContext, useRef } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, SupabaseContextType, UserProfile } from '@/lib/supabase';
import { toast } from 'sonner';
import LoadingSpinner from './LoadingSpinner';

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export const SessionContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userRole, setUserRole] = useState<'anonymous' | 'user' | 'admin'>('anonymous');
  const [userAccountStatus, setUserAccountStatus] = useState<'unknown' | 'active' | 'banned'>('unknown');
  
  const isInitialLoad = useRef(true);

  const fetchUserProfile = useCallback(async (user: User) => {
    if (!user) {
      setUserProfile(null);
      setUserRole('anonymous');
      setUserAccountStatus('unknown');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        const profile = data as UserProfile;
        
        // CRITICAL: If user is banned, force sign out immediately
        if (profile.account_status === 'banned') {
          console.warn("[SessionContextProvider] Banned user detected, forcing sign out.");
          await supabase.auth.signOut();
          setSession(null);
          setUserProfile(null);
          setUserRole('anonymous');
          setUserAccountStatus('banned');
          return;
        }

        setUserProfile(profile);
        setUserRole(profile.role as 'user' | 'admin');
        setUserAccountStatus(profile.account_status as 'active' | 'banned');
      } else {
        setUserProfile(null);
        setUserRole('anonymous');
        setUserAccountStatus('unknown');
      }
    } catch (error: any) {
      console.error("[SessionContextProvider] Error fetching profile:", error.message);
      setUserProfile(null);
      setUserRole('anonymous');
      setUserAccountStatus('unknown');
    }
  }, []);

  const updateSessionAndProfile = useCallback(async (newSession: Session | null) => {
    setSession(newSession);

    if (newSession?.user) {
      await fetchUserProfile(newSession.user);
    } else {
      setUserProfile(null);
      setUserRole('anonymous');
      setUserAccountStatus('unknown');
    }
    
    if (isInitialLoad.current) {
      setLoadingSession(false);
      isInitialLoad.current = false;
    }
  }, [fetchUserProfile]);


  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        updateSessionAndProfile(data.session);
      }
    }).catch(error => {
      console.error("[SessionContextProvider] Error getting initial session:", error);
      if (isMounted) {
        updateSessionAndProfile(null); 
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!isMounted) return;
      
      if (_event === 'SIGNED_IN' || _event === 'TOKEN_REFRESHED' || _event === 'USER_UPDATED') {
        updateSessionAndProfile(newSession);
      } else if (_event === 'SIGNED_OUT') {
        setSession(null);
        setUserProfile(null);
        setUserRole('anonymous');
        setUserAccountStatus('unknown');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, updateSessionAndProfile]);

  const refreshUserProfile = useCallback(async () => {
    if (session?.user) {
      await fetchUserProfile(session.user);
    }
  }, [session, fetchUserProfile]);

  if (loadingSession) {
    return <LoadingSpinner />;
  }

  return (
    <SupabaseContext.Provider value={{ supabase, session, loadingSession, userProfile, userRole, userAccountStatus, refreshUserProfile }}>
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SessionContextProvider');
  }
  return context;
};