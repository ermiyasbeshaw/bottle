"use client";

import { motion } from "framer-motion";
import { Heart, MessageCircle, User, Flame } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

type NavView = "discover" | "matches" | "profile";

const navItems: {
  id: NavView;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}[] = [
  { id: "discover", icon: Flame, label: "Discover" },
  { id: "matches", icon: MessageCircle, label: "Matches" },
  { id: "profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const { currentView, setCurrentView, unreadCount } = useAppStore();

  const isNavView = (v: string): v is NavView =>
    ["discover", "matches", "profile"].includes(v);

  const activeTab = isNavView(currentView) ? currentView : "discover";

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bottom-nav">
      <div className="mx-4 mb-3">
        <div className="glass-card rounded-2xl px-2 py-2 flex items-center justify-around">
          {navItems.map(({ id, icon: Icon, label }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setCurrentView(id)}
                className={cn(
                  "relative flex flex-col items-center gap-1 px-5 py-2 rounded-xl transition-all duration-200",
                  isActive ? "text-[#ff3b5c]" : "text-white/40"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-[#ff3b5c]/10 rounded-xl"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative">
                  <Icon className="w-6 h-6" />
                  {id === "matches" && unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff3b5c] rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
