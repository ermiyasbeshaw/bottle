"use client";

import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import type { DiscoverProfile, UserProfile } from "@/types";

interface MatchModalProps {
  isOpen: boolean;
  matchedProfile: DiscoverProfile | null;
  currentUser: UserProfile | null;
  onMessage: () => void;
  onClose: () => void;
}

export function MatchModal({
  isOpen,
  matchedProfile,
  currentUser,
  onMessage,
  onClose,
}: MatchModalProps) {
  return (
    <AnimatePresence>
      {isOpen && matchedProfile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-6"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-full max-w-sm bg-[#1c1c1e] rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Background gradient */}
            <div className="relative bg-gradient-to-b from-[#ff3b5c]/20 to-transparent pt-10 pb-6 px-6">
              {/* Floating hearts */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-2xl pointer-events-none"
                  initial={{
                    x: Math.random() * 200 - 100 + 150,
                    y: 100,
                    opacity: 0,
                    scale: 0,
                  }}
                  animate={{
                    y: -50,
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.2,
                    repeat: Infinity,
                    repeatDelay: 1,
                  }}
                >
                  ❤️
                </motion.div>
              ))}

              <div className="text-center mb-6">
                <motion.h2
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className="text-3xl font-black text-white"
                >
                  It&apos;s a Match! 🎉
                </motion.h2>
                <p className="text-white/60 text-sm mt-1">
                  You and {matchedProfile.first_name} liked each other
                </p>
              </div>

              {/* Avatars */}
              <div className="flex items-center justify-center gap-4">
                <motion.div
                  initial={{ x: -40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Avatar
                    userId={currentUser?.id ?? "me"}
                    name={currentUser?.first_name ?? "You"}
                    photoUrl={currentUser?.photo_url}
                    size="lg"
                    className="ring-4 ring-[#ff3b5c]"
                  />
                </motion.div>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: "spring" }}
                  className="text-3xl"
                >
                  💕
                </motion.div>

                <motion.div
                  initial={{ x: 40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Avatar
                    userId={matchedProfile.id}
                    name={matchedProfile.first_name}
                    photoUrl={matchedProfile.photos?.[0]}
                    size="lg"
                    className="ring-4 ring-[#ff3b5c]"
                  />
                </motion.div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 pb-8 flex flex-col gap-3">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={onMessage}
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Send a Message
              </Button>
              <Button
                variant="ghost"
                size="md"
                fullWidth
                onClick={onClose}
              >
                Keep Swiping
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
