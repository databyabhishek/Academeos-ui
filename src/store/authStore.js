import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  profile: null,
  isLoading: true,

  setAuth: (user, session) => set({ user, session }),
  setProfile: (profile) => set({ profile }),
  setLoading: (isLoading) => set({ isLoading }),

  // ---------- SIGN IN ----------
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    set({ user: data.user, session: data.session });
    // Fetch profile – if it fails, create one manually
    await get().fetchOrCreateProfile(data.user);
    return data;
  },

  // ---------- SIGN UP ----------
  signUp: async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error) throw error;
    // After signup, the trigger should create a profile, but we wait for email confirmation.
    // If email confirmation is disabled, the user is already logged in.
    // We'll handle profile creation in the session handler.
    return data;
  },

  // ---------- SIGN OUT ----------
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    set({ user: null, session: null, profile: null });
    // Force reload to clear all stores
    window.location.href = '/login';
  },

  // ---------- FETCH OR CREATE PROFILE ----------
  fetchOrCreateProfile: async (user) => {
    // Try to fetch existing profile
    let { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();  // Use .maybeSingle() – returns null if no row

    if (error && error.code !== 'PGRST116') {
      // PGRST116 means no rows – that's fine
      console.error('Error fetching profile:', error);
      throw error;
    }

    // If no profile, create one
    if (!data) {
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          full_name: user.user_metadata?.full_name || 'User',
          role: 'student'
        })
        .select()
        .single();

      if (insertError) {
        console.error('Error creating profile:', insertError);
        throw insertError;
      }
      data = newProfile;
    }

    set({ profile: data });
    return data;
  },

  // ---------- INITIALIZE ON APP LOAD ----------
  initialize: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      set({ user: session.user, session, isLoading: false });
      try {
        await get().fetchOrCreateProfile(session.user);
      } catch (e) {
        console.error('Profile init error:', e);
        // Even if profile fails, we keep user logged in
      }
    } else {
      set({ isLoading: false });
    }
  },
  // ---------- FORGOT PASSWORD ----------
resetPassword: async (email) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw error;
},

// ---------- UPDATE PASSWORD ----------
updatePassword: async (newPassword) => {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
}));