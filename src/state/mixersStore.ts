import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Mixer, MixersState, CreateMixerForm, Rating, RSVP, ApiResponse } from "../types";
import { firestoreService } from "../services/firestoreService";

interface MixersStore extends MixersState {
  // Actions
  loadUserMixers: (userId: string) => Promise<void>;
  createMixer: (userId: string, data: CreateMixerForm) => Promise<ApiResponse<Mixer>>;
  getMixer: (mixerId: string) => Promise<Mixer | null>;
  updateRSVP: (mixerId: string, groupId: string, rsvp: Omit<RSVP, "updatedAt">) => Promise<ApiResponse<void>>;
  addRating: (mixerId: string, rating: Omit<Rating, "createdAt">) => Promise<ApiResponse<void>>;
  getRSVPs: (mixerId: string) => Promise<RSVP[]>;
  getRatings: (mixerId: string) => Promise<Rating[]>;
  setMixers: (mixers: { upcoming: Mixer[]; past: Mixer[]; proposals: Mixer[] }) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  setupMixerListener: (mixerId: string, callback: (mixer: Mixer | null) => void) => () => void;
}

const useMixersStore = create<MixersStore>()(
  persist(
    (set, get) => ({
      // State
      upcomingMixers: [],
      pastMixers: [],
      currentProposals: [],
      highlights: [],
      leaderboard: [],
      isLoading: false,
      error: null,

      // Actions
      loadUserMixers: async (userId: string) => {
        set({ isLoading: true, error: null });
        try {
          const mixers = await firestoreService.getUserMixers(userId);
          set({ 
            upcomingMixers: mixers.upcoming,
            pastMixers: mixers.past,
            currentProposals: mixers.proposals,
            isLoading: false 
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
        }
      },

      createMixer: async (userId: string, data: CreateMixerForm) => {
        set({ isLoading: true, error: null });
        try {
          const result = await firestoreService.createMixer(userId, data);
          
          if (result.success && result.data) {
            const currentProposals = get().currentProposals;
            set({ 
              currentProposals: [result.data, ...currentProposals], 
              isLoading: false 
            });
            return { success: true, data: result.data };
          } else {
            set({ error: result.error, isLoading: false });
            return { success: false, error: result.error };
          }
        } catch (error: any) {
          const errorMessage = error.message || "Failed to create mixer";
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      getMixer: async (mixerId: string) => {
        try {
          return await firestoreService.getMixer(mixerId);
        } catch (error: any) {
          set({ error: error.message });
          return null;
        }
      },

      updateRSVP: async (mixerId: string, groupId: string, rsvp: Omit<RSVP, "updatedAt">) => {
        try {
          const result = await firestoreService.updateRSVP(mixerId, groupId, rsvp);
          
          if (result.success) {
            // Optionally refresh mixer data to get updated RSVPs
            // This could be optimized by updating local state directly
          }
          
          return result;
        } catch (error: any) {
          const errorMessage = error.message || "Failed to update RSVP";
          set({ error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      addRating: async (mixerId: string, rating: Omit<Rating, "createdAt">) => {
        try {
          const result = await firestoreService.addRating(mixerId, rating);
          
          if (result.success) {
            // Optionally refresh mixer data to get updated ratings
            // This could be optimized by updating local state directly
          }
          
          return result;
        } catch (error: any) {
          const errorMessage = error.message || "Failed to add rating";
          set({ error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      getRSVPs: async (mixerId: string) => {
        try {
          return await firestoreService.getRSVPs(mixerId);
        } catch (error: any) {
          set({ error: error.message });
          return [];
        }
      },

      getRatings: async (mixerId: string) => {
        try {
          return await firestoreService.getRatings(mixerId);
        } catch (error: any) {
          set({ error: error.message });
          return [];
        }
      },

      setMixers: (mixers: { upcoming: Mixer[]; past: Mixer[]; proposals: Mixer[] }) => {
        set({ 
          upcomingMixers: mixers.upcoming,
          pastMixers: mixers.past,
          currentProposals: mixers.proposals
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      setupMixerListener: (mixerId: string, callback: (mixer: Mixer | null) => void) => {
        return firestoreService.onMixerChanged(mixerId, callback);
      },
    }),
    {
      name: "mixers-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist mixer data, not loading states
      partialize: (state) => ({ 
        upcomingMixers: state.upcomingMixers,
        pastMixers: state.pastMixers,
        currentProposals: state.currentProposals,
        highlights: state.highlights,
        leaderboard: state.leaderboard
      }),
    }
  )
);

export default useMixersStore;