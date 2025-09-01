import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User, AuthState, LoginForm, RegisterForm } from "../types";
import { authService } from "../services/authService";

interface AuthStore extends AuthState {
  // Actions
  signIn: (data: LoginForm) => Promise<{ success: boolean; error?: string }>;
  signUp: (data: RegisterForm) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => void;
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      isLoading: true,
      isAuthenticated: false,

      // Actions
      signIn: async (data: LoginForm) => {
        set({ isLoading: true });
        const result = await authService.signIn(data);
        
        if (result.success && result.data) {
          set({ 
            user: result.data, 
            isAuthenticated: true, 
            isLoading: false 
          });
          return { success: true };
        } else {
          set({ isLoading: false });
          return { success: false, error: result.error };
        }
      },

      signUp: async (data: RegisterForm) => {
        set({ isLoading: true });
        const result = await authService.signUp(data);
        
        if (result.success && result.data) {
          set({ 
            user: result.data, 
            isAuthenticated: true, 
            isLoading: false 
          });
          return { success: true };
        } else {
          set({ isLoading: false });
          return { success: false, error: result.error };
        }
      },

      signOut: async () => {
        set({ isLoading: true });
        await authService.signOut();
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false 
        });
      },

      resetPassword: async (email: string) => {
        const result = await authService.resetPassword(email);
        return { 
          success: result.success, 
          error: result.error 
        };
      },

      updateProfile: async (updates: Partial<User>) => {
        const { user } = get();
        if (!user) {
          return { success: false, error: "No user logged in" };
        }

        set({ isLoading: true });
        const result = await authService.updateProfile(user.id, updates);
        
        if (result.success && result.data) {
          set({ 
            user: result.data, 
            isLoading: false 
          });
          return { success: true };
        } else {
          set({ isLoading: false });
          return { success: false, error: result.error };
        }
      },

      setUser: (user: User | null) => {
        set({ 
          user, 
          isAuthenticated: !!user, 
          isLoading: false 
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      initialize: () => {
        set({ isLoading: true });
        
        // Set up auth state listener
        const unsubscribe = authService.onAuthStateChanged((user) => {
          set({ 
            user, 
            isAuthenticated: !!user, 
            isLoading: false 
          });
        });

        // Return cleanup function (though we can't use it in this context)
        return unsubscribe;
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist user data, not loading states
      partialize: (state) => ({ 
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);

export default useAuthStore;