"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { MapPin, Star, BadgeCheck } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import type { DiscoverProfile } from "@/types";
import { cn } from "@/lib/utils";

interface SwipeCardProps {
  profile: DiscoverProfile;
  onSwipe: (action: "like" | "pass") => void;
  isTop: boolean;
  stackIndex: number;
}

const SWIPE_THRESHOLD = 80;

export function SwipeCard({ profile, onSwipe, isTop, stackIndex }: SwipeCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, -20], [1, 0]);
  const cardOpacity = useTransform(x, [-300, 0, 300], [0, 1, 0]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    setIsDragging(false);
    if (info.offset.x > SWIPE_THRESHOLD) {
      onSwipe("like");
    } else if (info.offset.x < -SWIPE_THRESHOLD) {
      onSwipe("pass");
    }
  }

  const scale = isTop ? 1 : 1 - stackIndex * 0.04;
  const yOffset = isTop ? 0 : stackIndex * 10;

  return (
    <motion.div
      className={cn(
        "absolute inset-0 cursor-grab active:cursor-grabbing",
        !isTop && "pointer-events-none"
      )}
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        opacity: isTop ? cardOpacity : 1,
        scale,
        y: yOffset,
        zIndex: 10 - stackIndex,
      }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: isTop ? 1.02 : scale }}
    >
      <div className="w-full h-full rounded-3xl overflow-hidden bg-[#1c1c1e] shadow-2xl">
        {/* Photo area */}
        <div className="relative h-[65%] bg-gradient-to-br from-[#2a2a2e] to-[#1c1c1e]">
          <Avatar
            userId={profile.id}
            name={profile.first_name}
            photoUrl={profile.photos?.[0]}
            size="xl"
            className="absolute inset-0 w-full h-full rounded-none"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c1c1e] via-transparent to-transparent" />

          {/* Like/Pass indicators */}
          {isTop && (
            <>
              <motion.div
                style={{ opacity: likeOpacity }}
                className="absolute top-6 left-6 bg-green-500 text-white font-black text-2xl px-4 py-2 rounded-2xl border-4 border-green-400 rotate-[-15deg]"
              >
                LIKE 💚
              </motion.div>
              <motion.div
                style={{ opacity: passOpacity }}
                className="absolute top-6 right-6 bg-red-500 text-white font-black text-2xl px-4 py-2 rounded-2xl border-4 border-red-400 rotate-[15deg]"
              >
                PASS ❌
              </motion.div>
            </>
          )}

          {/* Badges */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            {profile.is_premium && (
              <div className="bg-yellow-500/90 backdrop-blur-sm text-black text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3" />
                Premium
              </div>
            )}
            {profile.compatibility_score && profile.compatibility_score >= 85 && (
              <div className="bg-[#ff3b5c]/90 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-full">
                {profile.compatibility_score}% match
              </div>
            )}
          </div>
        </div>

        {/* Info area */}
        <div className="p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white">
              {profile.first_name}
              {profile.age ? `, ${profile.age}` : ""}
            </h3>
            {profile.is_verified && (
              <BadgeCheck className="w-5 h-5 text-blue-400 flex-shrink-0" />
            )}
          </div>

          {profile.location && (
            <div className="flex items-center gap-1 text-white/50 text-sm">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile.location}</span>
              {profile.distance_km && (
                <span className="text-white/30">· {profile.distance_km}km away</span>
              )}
            </div>
          )}

          {profile.bio && (
            <p className="text-white/70 text-sm leading-relaxed line-clamp-2">
              {profile.bio}
            </p>
          )}

          {profile.interests.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {profile.interests.slice(0, 3).map((interest) => (
                <span
                  key={interest}
                  className="text-xs bg-white/8 text-white/60 px-2.5 py-1 rounded-full border border-white/8"
                >
                  {interest}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
