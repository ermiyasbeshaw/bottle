"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { BottomNav } from "@/components/layout/BottomNav";
import { SplashScreen } from "@/components/screens/SplashScreen";
import { OnboardingScreen } from "@/components/screens/OnboardingScreen";
import { DiscoverScreen } from "@/components/screens/DiscoverScreen";
import { MatchesScreen } from "@/components/screens/MatchesScreen";
import { ProfileScreen } from "@/components/screens/ProfileScreen";
import { ChatScreen } from "@/components/screens/ChatScreen";

const SHOW_NAV = ["discover", "matches", "profile"];

export function App() {
  const { currentView, isLoading } = useAppStore();

  // Prevent body scroll on mobile
  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    return () => {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.height = "";
    };
  }, []);

  if (isLoading && currentView === "splash") {
    return <LoadingScreen />;
  }

  const showNav = SHOW_NAV.includes(currentView);

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#1c1c1e",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "16px",
            fontSize: "14px",
          },
          success: {
            iconTheme: { primary: "#ff3b5c", secondary: "#fff" },
          },
        }}
      />

      <div className="fixed inset-0 bg-[#0f0f0f] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            {currentView === "splash" && <SplashScreen />}
            {currentView === "onboarding" && <OnboardingScreen />}
            {currentView === "discover" && <DiscoverScreen />}
            {currentView === "matches" && <MatchesScreen />}
            {currentView === "profile" && <ProfileScreen />}
            {currentView === "chat" && <ChatScreen />}
          </motion.div>
        </AnimatePresence>

        {showNav && <BottomNav />}
      </div>
    </>
  );
}
