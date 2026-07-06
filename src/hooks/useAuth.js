import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, session, profile, isLoading, signIn, signUp, signOut, initialize } = useAuthStore();
  return { user, session, profile, isLoading, signIn, signUp, signOut, initialize };
};