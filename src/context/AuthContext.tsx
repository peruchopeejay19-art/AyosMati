import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Profile, TechnicianProfile } from '../types/database';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  techProfile: TechnicianProfile | null;
  loading: boolean;
  isConfigured: boolean;
  refreshProfile: () => Promise<void>;
  syncSession: (newSession: Session | null) => Promise<Profile | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  profile: null,
  techProfile: null,
  loading: true,
  isConfigured: isSupabaseConfigured,
  refreshProfile: async () => {},
  syncSession: async () => null,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [techProfile, setTechProfile] = useState<TechnicianProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    if (!isSupabaseConfigured) {
      setProfile(null);
      setTechProfile(null);
      return null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Failed to load profile from Supabase:', error.message);
      setProfile(null);
      setTechProfile(null);
      return null;
    }

    if (data) {
      const p = data as Profile;
      setProfile(p);

      if (p.role === 'technician') {
        const { data: tp } = await supabase
          .from('technician_profiles')
          .select('*')
          .eq('technician_id', userId)
          .maybeSingle();
        setTechProfile((tp as TechnicianProfile) || null);
      } else {
        setTechProfile(null);
      }
      return p;
    }

    setProfile(null);
    setTechProfile(null);
    return null;
  }, []);

  const syncSession = useCallback(
    async (newSession: Session | null): Promise<Profile | null> => {
      setSession(newSession);
      if (newSession?.user?.id) {
        setLoading(true);
        const loaded = await loadProfile(newSession.user.id);
        setLoading(false);
        return loaded;
      }
      setProfile(null);
      setTechProfile(null);
      setLoading(false);
      return null;
    },
    [loadProfile]
  );

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await loadProfile(session.user.id);
    }
  }, [session?.user?.id, loadProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user?.id) {
        await loadProfile(data.session.user.id);
      }
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      if (newSession?.user?.id) {
        setLoading(true);
        await loadProfile(newSession.user.id);
      } else {
        setProfile(null);
        setTechProfile(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setTechProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        techProfile,
        loading,
        isConfigured: isSupabaseConfigured,
        refreshProfile,
        syncSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
