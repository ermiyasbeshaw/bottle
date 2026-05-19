"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfile, DiscoverProfile, Match } from "@/types";

type AppView = "splash" | "onboarding" | "discover" | "matches" | "profile" | "chat";

interface AppState {
  // Auth
  token: string | null;
  currentUser: UserProfile | null;
  isAuthenticated: boolean;

  // Navigation
  currentView: AppView;
  chatMatchId: string | null;

  // Discovery
  discoverProfiles: DiscoverProfile[];
  currentCardIndex: number;

  // Matches
  matches: Match[];
  unreadCount: number;

  // UI
  isLoading: boolean;
  error: string | null;

  // Actions
  setToken: (token: string | null) => void;
  setCurrentUser: (user: UserProfile | null) => void;
  setCurrentView: (view: AppView) => void;
  openChat: (matchId: string) => void;
  setDiscoverProfiles: (profiles: DiscoverProfile[]) => void;
  removeTopCard: () => void;
  setMatches: (matches: Match[]) => void;
  addMatch: (match: Match) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      token: null,
      currentUser: null,
      isAuthenticated: false,
      currentView: "splash",
      chatMatchId: null,
      discoverProfiles: [],
      currentCardIndex: 0,
      matches: [],
      unreadCount: 0,
      isLoading: false,
      error: null,

      // Actions
      setToken: (token) =>
        set({ token, isAuthenticated: !!token }),

      setCurrentUser: (user) =>
        set({ currentUser: user }),

      setCurrentView: (view) =>
        set({ currentView: view }),

      openChat: (matchId) =>
        set({ chatMatchId: matchId, currentView: "chat" }),

      setDiscoverProfiles: (profiles) =>
        set({ discoverProfiles: profiles, currentCardIndex: 0 }),

      removeTopCard: () => {
        const { discoverProfiles, currentCardIndex } = get();
        if (currentCardIndex < discoverProfiles.length - 1) {
          set({ currentCardIndex: currentCardIndex + 1 });
        } else {
          set({ discoverProfiles: [], currentCardIndex: 0 });
        }
      },

      setMatches: (matches) => {
        const unread = matches.reduce((sum, m) => sum + m.unread_count, 0);
        set({ matches, unreadCount: unread });
      },

      addMatch: (match) => {
        const { matches } = get();
        set({ matches: [match, ...matches] });
      },

      setLoading: (isLoading) => set({ isLoading }),

      setError: (error) => set({ error }),

      logout: () =>
        set({
          token: null,
          currentUser: null,
          isAuthenticated: false,
          currentView: "splash",
          discoverProfiles: [],
          matches: [],
        }),
    }),
    {
      name: "bottle-store",
      partialize: (state) => ({
        token: state.token,
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
