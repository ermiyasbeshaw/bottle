"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, X, RefreshCw, Flame } from "lucide-react";
import { useTelegram } from "@/hooks/useTelegram";
import { useAppStore } from "@/store/useAppStore";
import { getDiscoverProfiles, swipeProfile } from "@/lib/api";
import { SwipeCard } from "@/components/discover/SwipeCard";
import { MatchModal } from "@/components/discover/MatchModal";
import { Button } from "@/components/ui/Button";
import { MOCK_PROFILES } from "@/lib/utils";
import type { DiscoverProfile, Match } from "@/types";
import toast from "react-hot-toast";

export function DiscoverScreen() {
  const { haptic } = useTelegram();
  const {
    discoverProfiles,
    currentCardIndex,
    setDiscoverProfiles,
    removeTopCard,
    currentUser,
    addMatch,
    openChat,
  } = useAppStore();

  const [isLoading, setIsLoading] = useState(false);
  const [matchModal, setMatchModal] = useState<{
    open: boolean;
    profile: DiscoverProfile | null;
    matchId: string | null;
  }>({ open: false, profile: null, matchId: null });

  const loadProfiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const profiles = await getDiscoverProfiles();
      setDiscoverProfiles(profiles);
    } catch {
      // Use mock data in dev
      setDiscoverProfiles(MOCK_PROFILES as DiscoverProfile[]);
    } finally {
      setIsLoading(false);
    }
  }, [setDiscoverProfiles]);

  useEffect(() => {
    if (discoverProfiles.length === 0) {
      loadProfiles();
    }
  }, [discoverProfiles.length, loadProfiles]);

  const visibleProfiles = discoverProfiles.slice(
    currentCardIndex,
    currentCardIndex + 3
  );

  async function handleSwipe(action: "like" | "pass") {
    const profile = discoverProfiles[currentCardIndex];
    if (!profile) return;

    if (action === "like") {
      haptic.impact("medium");
    } else {
      haptic.impact("light");
    }

    removeTopCard();

    try {
      const result = await swipeProfile(profile.id, action);
      if (result.matched && result.match_id) {
        haptic.success();
        // Add to matches
        const newMatch: Match = {
          id: result.match_id,
          matched_user: profile,
          created_at: new Date().toISOString(),
          last_message: undefined,
          unread_count: 0,
        };
        addMatch(newMatch);
        setMatchModal({ open: true, profile, matchId: result.match_id });
      }
    } catch {
      // Silently handle in dev mode
      if (action === "like" && Math.random() > 0.6) {
        // Simulate occasional match in dev
        const fakeMatchId = `match-${Date.now()}`;
        const newMatch: Match = {
          id: fakeMatchId,
          matched_user: profile,
          created_at: new Date().toISOString(),
          last_message: undefined,
          unread_count: 0,
        };
        addMatch(newMatch);
        setMatchModal({ open: true, profile, matchId: fakeMatchId });
      }
    }
  }

  function handleMessage() {
    if (matchModal.matchId) {
      openChat(matchModal.matchId);
    }
    setMatchModal({ open: false, profile: null, matchId: null });
  }

  const isEmpty = visibleProfiles.length === 0 && !isLoading;

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#ff3b5c] to-[#ff6b35] flex items-center justify-center">
            <span className="text-base">🍾</span>
          </div>
          <h1 className="text-xl font-bold text-white">Bottle</h1>
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-full px-3 py-1.5">
          <Flame className="w-4 h-4 text-[#ff3b5c]" />
          <span className="text-white/70 text-xs font-medium">
            {discoverProfiles.length - currentCardIndex} left
          </span>
        </div>
      </div>

      {/* Card stack */}
      <div className="flex-1 relative mx-4 my-2">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/5 shimmer" />
              <div className="text-white/40 text-sm">Finding people near you...</div>
            </div>
          </div>
        ) : isEmpty ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
            <div className="text-6xl">🌍</div>
            <div className="text-center">
              <h3 className="text-white font-bold text-lg">You&apos;ve seen everyone!</h3>
              <p className="text-white/40 text-sm mt-1">
                Check back later for new people
              </p>
            </div>
            <Button variant="outline" size="md" onClick={loadProfiles}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        ) : (
          <AnimatePresence>
            {visibleProfiles
              .slice()
              .reverse()
              .map((profile, reversedIdx) => {
                const stackIndex = visibleProfiles.length - 1 - reversedIdx;
                const isTop = stackIndex === 0;
                return (
                  <SwipeCard
                    key={profile.id}
                    profile={profile}
                    onSwipe={handleSwipe}
                    isTop={isTop}
                    stackIndex={stackIndex}
                  />
                );
              })}
          </AnimatePresence>
        )}
      </div>

      {/* Action buttons */}
      {!isEmpty && !isLoading && (
        <div className="flex items-center justify-center gap-6 px-5 pb-24">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe("pass")}
            className="w-16 h-16 rounded-full bg-white/8 border border-white/10 flex items-center justify-center shadow-lg"
          >
            <X className="w-7 h-7 text-white/60" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe("like")}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-[#ff3b5c] to-[#ff6b35] flex items-center justify-center shadow-2xl shadow-[#ff3b5c]/40"
          >
            <Heart className="w-9 h-9 text-white fill-white" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => toast("Super Like coming soon! ⭐", { icon: "⭐" })}
            className="w-16 h-16 rounded-full bg-yellow-500/15 border border-yellow-500/30 flex items-center justify-center shadow-lg"
          >
            <span className="text-2xl">⭐</span>
          </motion.button>
        </div>
      )}

      {/* Match modal */}
      <MatchModal
        isOpen={matchModal.open}
        matchedProfile={matchModal.profile}
        currentUser={currentUser}
        onMessage={handleMessage}
        onClose={() => setMatchModal({ open: false, profile: null, matchId: null })}
      />
    </div>
  );
}
