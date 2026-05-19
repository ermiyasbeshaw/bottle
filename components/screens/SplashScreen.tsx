"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useTelegram } from "@/hooks/useTelegram";
import { useAppStore } from "@/store/useAppStore";
import { authenticateWithTelegram, setAuthToken } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import toast from "react-hot-toast";

export function SplashScreen() {
  const { tg, user, initData, isReady } = useTelegram();
  const { setToken, setCurrentUser, setCurrentView, setLoading, isLoading } =
    useAppStore();

  useEffect(() => {
    if (!isReady) return;

    // Auto-authenticate if we have Telegram initData
    if (initData && user) {
      handleAuth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady, initData]);

  async function handleAuth() {
    setLoading(true);
    try {
      const response = await authenticateWithTelegram(initData);
      setAuthToken(response.access_token);
      setToken(response.access_token);
      setCurrentUser(response.user);

      // Check if onboarding is complete
      const needsOnboarding =
        !response.user.bio || !response.user.age || !response.user.gender;
      setCurrentView(needsOnboarding ? "onboarding" : "discover");
    } catch (err) {
      console.error("Auth error:", err);
      // In dev mode without backend, go straight to discover with mock data
      if (process.env.NODE_ENV === "development") {
        setCurrentView("discover");
      } else {
        toast.error("Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  const features = [
    { emoji: "💫", text: "Discover people near you" },
    { emoji: "❤️", text: "Match and connect instantly" },
    { emoji: "💬", text: "Chat right inside Telegram" },
  ];

  return (
    <div className="fixed inset-0 bg-[#0f0f0f] flex flex-col overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-[#ff3b5c]/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-[#ff6b35]/15 rounded-full blur-3xl" />
      </div>

      <div className="relative flex flex-col flex-1 items-center justify-between px-6 py-12">
        {/* Logo section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col items-center gap-4 mt-8"
        >
          <div className="relative">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#ff3b5c] to-[#ff6b35] flex items-center justify-center shadow-2xl shadow-[#ff3b5c]/40">
              <span className="text-5xl">🍾</span>
            </div>
            <motion.div
              className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#ff3b5c] to-[#ff6b35] opacity-20"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white tracking-tight">
              Bottle
            </h1>
            <p className="text-white/50 text-base mt-1">
              Social discovery for Africa
            </p>
          </div>
        </motion.div>

        {/* Feature list */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex flex-col gap-4 w-full max-w-xs"
        >
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.1, duration: 0.4 }}
              className="flex items-center gap-4 glass-card rounded-2xl px-4 py-3"
            >
              <span className="text-2xl">{f.emoji}</span>
              <span className="text-white/80 text-sm font-medium">{f.text}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="w-full max-w-xs flex flex-col gap-3"
        >
          {user ? (
            <div className="text-center mb-2">
              <p className="text-white/60 text-sm">
                Welcome back,{" "}
                <span className="text-white font-semibold">
                  {user.first_name}
                </span>
                !
              </p>
            </div>
          ) : null}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={isLoading}
            onClick={handleAuth}
          >
            {user ? "Continue with Telegram" : "Get Started"}
          </Button>

          <p className="text-center text-white/30 text-xs px-4">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </motion.div>
      </div>
    </div>
  );
}
