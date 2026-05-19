"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Search } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getMatches } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";
import type { Match } from "@/types";

export function MatchesScreen() {
  const { matches, setMatches, openChat } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadMatches();
  }, []);

  async function loadMatches() {
    setIsLoading(true);
    try {
      const data = await getMatches();
      setMatches(data);
    } catch {
      // Keep existing matches (mock data from swipes)
    } finally {
      setIsLoading(false);
    }
  }

  const filtered = matches.filter((m) =>
    m.matched_user.first_name.toLowerCase().includes(search.toLowerCase())
  );

  // Separate new matches (no messages) from conversations
  const newMatches = filtered.filter((m) => !m.last_message);
  const conversations = filtered.filter((m) => !!m.last_message);

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f]">
      {/* Header */}
      <div className="px-5 pt-4 pb-3">
        <h1 className="text-2xl font-bold text-white">Matches</h1>
        <p className="text-white/40 text-sm mt-0.5">
          {matches.length} connection{matches.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Search */}
      <div className="px-5 mb-4">
        <div className="flex items-center gap-3 bg-white/5 border border-white/8 rounded-2xl px-4 py-3">
          <Search className="w-4 h-4 text-white/30 flex-shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search matches..."
            className="flex-1 bg-transparent text-white placeholder-white/30 text-sm focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scroll-area">
        {isLoading ? (
          <div className="flex flex-col gap-3 px-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3">
                <div className="w-14 h-14 rounded-full shimmer" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-4 w-32 rounded shimmer" />
                  <div className="h-3 w-48 rounded shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 px-8">
            <div className="text-6xl">💌</div>
            <div className="text-center">
              <h3 className="text-white font-bold text-lg">No matches yet</h3>
              <p className="text-white/40 text-sm mt-1">
                Start swiping to find your connections
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col">
            {/* New matches row */}
            {newMatches.length > 0 && (
              <div className="mb-4">
                <h2 className="text-white/50 text-xs font-semibold uppercase tracking-wider px-5 mb-3">
                  New Matches
                </h2>
                <div className="flex gap-4 px-5 overflow-x-auto pb-2">
                  {newMatches.map((match, i) => (
                    <motion.button
                      key={match.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => openChat(match.id)}
                      className="flex flex-col items-center gap-2 flex-shrink-0"
                    >
                      <div className="relative">
                        <Avatar
                          userId={match.matched_user.id}
                          name={match.matched_user.first_name}
                          photoUrl={match.matched_user.photos?.[0]}
                          size="md"
                          verified={match.matched_user.is_verified}
                        />
                        <div className="absolute inset-0 rounded-full ring-2 ring-[#ff3b5c]" />
                      </div>
                      <span className="text-white/70 text-xs font-medium max-w-[56px] truncate">
                        {match.matched_user.first_name}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Conversations */}
            {conversations.length > 0 && (
              <div>
                <h2 className="text-white/50 text-xs font-semibold uppercase tracking-wider px-5 mb-2">
                  Messages
                </h2>
                <div className="flex flex-col">
                  {conversations.map((match, i) => (
                    <MatchRow
                      key={match.id}
                      match={match}
                      index={i}
                      onOpen={() => openChat(match.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* All matches as list if no conversations */}
            {conversations.length === 0 && newMatches.length > 0 && (
              <div className="px-5 mt-2">
                <p className="text-white/30 text-sm text-center">
                  Say hello to your new matches! 👋
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MatchRow({
  match,
  index,
  onOpen,
}: {
  match: Match;
  index: number;
  onOpen: () => void;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onOpen}
      className="flex items-center gap-4 px-5 py-3 hover:bg-white/3 active:bg-white/5 transition-colors text-left"
    >
      <Avatar
        userId={match.matched_user.id}
        name={match.matched_user.first_name}
        photoUrl={match.matched_user.photos?.[0]}
        size="md"
        verified={match.matched_user.is_verified}
        showOnline={Math.random() > 0.5}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-white font-semibold text-sm">
            {match.matched_user.first_name}
          </span>
          <span className="text-white/30 text-xs">
            {formatRelativeTime(match.created_at)}
          </span>
        </div>
        <p className="text-white/40 text-xs mt-0.5 truncate">
          {match.last_message ?? "Matched! Say hello 👋"}
        </p>
      </div>
      {match.unread_count > 0 && (
        <div className="w-5 h-5 rounded-full bg-[#ff3b5c] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[10px] font-bold">
            {match.unread_count}
          </span>
        </div>
      )}
    </motion.button>
  );
}
