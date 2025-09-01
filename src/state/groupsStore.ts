import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Group, GroupsState, CreateGroupForm, ApiResponse } from "../types";
import { firestoreService } from "../services/firestoreService";

interface GroupsStore extends GroupsState {
  // Actions
  loadUserGroups: (userId: string) => Promise<void>;
  createGroup: (userId: string, data: CreateGroupForm) => Promise<ApiResponse<Group>>;
  joinGroup: (groupId: string, userId: string) => Promise<ApiResponse<void>>;
  leaveGroup: (groupId: string, userId: string) => Promise<ApiResponse<void>>;
  getGroup: (groupId: string) => Promise<Group | null>;
  setGroups: (groups: Group[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  setupGroupsListener: (userId: string) => () => void;
}

const useGroupsStore = create<GroupsStore>()(
  persist(
    (set, get) => ({
      // State
      groups: [],
      isLoading: false,
      error: null,

      // Actions
      loadUserGroups: async (userId: string) => {
        set({ isLoading: true, error: null });
        try {
          const groups = await firestoreService.getUserGroups(userId);
          set({ groups, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
        }
      },

      createGroup: async (userId: string, data: CreateGroupForm) => {
        set({ isLoading: true, error: null });
        try {
          const result = await firestoreService.createGroup(userId, data);
          
          if (result.success && result.data) {
            const currentGroups = get().groups;
            set({ 
              groups: [result.data, ...currentGroups], 
              isLoading: false 
            });
            return { success: true, data: result.data };
          } else {
            set({ error: result.error, isLoading: false });
            return { success: false, error: result.error };
          }
        } catch (error: any) {
          const errorMessage = error.message || "Failed to create group";
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      joinGroup: async (groupId: string, userId: string) => {
        try {
          const result = await firestoreService.joinGroup(groupId, userId);
          
          if (result.success) {
            // Refresh groups to get updated data
            await get().loadUserGroups(userId);
          }
          
          return result;
        } catch (error: any) {
          const errorMessage = error.message || "Failed to join group";
          set({ error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      leaveGroup: async (groupId: string, userId: string) => {
        try {
          const result = await firestoreService.leaveGroup(groupId, userId);
          
          if (result.success) {
            // Remove group from local state
            const currentGroups = get().groups;
            const updatedGroups = currentGroups.filter(group => group.id !== groupId);
            set({ groups: updatedGroups });
          }
          
          return result;
        } catch (error: any) {
          const errorMessage = error.message || "Failed to leave group";
          set({ error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      getGroup: async (groupId: string) => {
        try {
          return await firestoreService.getGroup(groupId);
        } catch (error: any) {
          set({ error: error.message });
          return null;
        }
      },

      setGroups: (groups: Group[]) => {
        set({ groups });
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

      setupGroupsListener: (userId: string) => {
        return firestoreService.onGroupsChanged(userId, (groups) => {
          set({ groups, isLoading: false });
        });
      },
    }),
    {
      name: "groups-storage",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist groups data, not loading states
      partialize: (state) => ({ 
        groups: state.groups 
      }),
    }
  )
);

export default useGroupsStore;