import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Profile, TechnicianProfile } from '../types/database';

interface SyncSessionResult {
  profile: Profile | null;
  errorMessage?: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  techProfile: TechnicianProfile | null;
  loading: boolean;
  isConfigured: boolean;
  refreshProfile: () => Promise<void>;
  syncSession: (newSession: Session | null) => Promise<SyncSessionResult>;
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
  syncSession: async () => ({ profile: null }),
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [techProfile, setTechProfile] = useState<TechnicianProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string): Promise<SyncSessionResult> => {
    if (!isSupabaseConfigured) {
      setProfile(null);
      setTechProfile(null);
      return { profile: null, errorMessage: 'Supabase is not configured in .env.' };
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Failed to load profile from Supabase:', error);
      setProfile(null);
      setTechProfile(null);
      return { profile: null, errorMessage: `${error.code || 'DB_ERROR'}: ${error.message}` };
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
      return { profile: p };
    }

    setProfile(null);
    setTechProfile(null);
    return { profile: null, errorMessage: `No row in public.profiles with id=${userId}` };
  }, []);

  const syncSession = useCallback(
    async (newSession: Session | null): Promise<SyncSessionResult> => {
      setSession(newSession);
      if (newSession?.user?.id) {
        setLoading(true);
        const result = await loadProfile(newSession.user.id);
        setLoading(false);
        return result;
      }
      setProfile(null);
      setTechProfile(null);
      setLoading(false);
      return { profile: null };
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
    if (profile) {
      await supabase.from('system_activity_logs').insert({
        actor_id: profile.id,
        actor_name: profile.full_name,
        actor_role: profile.role,
        action: 'USER_LOGOUT',
        entity_type: 'auth',
        entity_id: profile.email,
        description: `${profile.full_name} (${profile.role}) signed out.`,
        severity: 'info',
      });
    }
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setTechProfile(null);
  }, [profile]);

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
