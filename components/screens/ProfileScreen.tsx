"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  Edit3,
  MapPin,
  Calendar,
  Heart,
  BadgeCheck,
  Star,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { useTelegram } from "@/hooks/useTelegram";
import { useAppStore } from "@/store/useAppStore";
import { updateProfile } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { INTERESTS, ETHIOPIAN_CITIES } from "@/lib/utils";
import type { Gender, LookingFor } from "@/types";
import toast from "react-hot-toast";

export function ProfileScreen() {
  const { haptic, showConfirm } = useTelegram();
  const { currentUser, setCurrentUser, logout } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState({
    bio: currentUser?.bio ?? "",
    location: currentUser?.location ?? "",
    interests: currentUser?.interests ?? [],
  });

  async function handleSave() {
    setIsSaving(true);
    try {
      const updated = await updateProfile(editData);
      setCurrentUser(updated);
      haptic.success();
      toast.success("Profile updated!");
      setIsEditing(false);
    } catch {
      if (process.env.NODE_ENV === "development") {
        // Mock update
        setCurrentUser({ ...currentUser!, ...editData });
        haptic.success();
        toast.success("Profile updated!");
        setIsEditing(false);
      } else {
        haptic.error();
        toast.error("Failed to save changes");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    const confirmed = await showConfirm("Are you sure you want to log out?");
    if (confirmed) {
      logout();
    }
  }

  function toggleInterest(interest: string) {
    haptic.selection();
    const current = editData.interests;
    if (current.includes(interest)) {
      setEditData({ ...editData, interests: current.filter((i) => i !== interest) });
    } else if (current.length < 5) {
      setEditData({ ...editData, interests: [...current, interest] });
    }
  }

  const user = currentUser;
  if (!user) return null;

  const lookingForLabels: Record<LookingFor, string> = {
    relationship: "Serious relationship 💑",
    friendship: "Friendship 🤝",
    casual: "Casual dating 😊",
    networking: "Networking 💼",
  };

  const stats = [
    { label: "Matches", value: "12", icon: "❤️" },
    { label: "Likes", value: "48", icon: "👍" },
    { label: "Views", value: "124", icon: "👀" },
  ];

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f] overflow-y-auto scroll-area pb-24">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <button
          onClick={() => { haptic.impact("light"); setIsEditing(!isEditing); }}
          className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center"
        >
          {isEditing ? (
            <span className="text-[#ff3b5c] text-sm font-semibold">Cancel</span>
          ) : (
            <Edit3 className="w-5 h-5 text-white/70" />
          )}
        </button>
      </div>

      {/* Profile card */}
      <div className="mx-4 mt-2 glass-card rounded-3xl overflow-hidden">
        {/* Cover gradient */}
        <div className="h-24 bg-gradient-to-br from-[#ff3b5c]/30 to-[#ff6b35]/20" />

        {/* Avatar + info */}
        <div className="px-5 pb-5">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="relative">
              <Avatar
                userId={user.id}
                name={user.first_name}
                photoUrl={user.photo_url}
                size="xl"
                className="ring-4 ring-[#0f0f0f]"
                verified={user.is_verified}
              />
            </div>
            {user.is_premium && (
              <div className="flex items-center gap-1 bg-yellow-500/20 border border-yellow-500/30 rounded-full px-3 py-1.5">
                <Star className="w-3.5 h-3.5 text-yellow-400" />
                <span className="text-yellow-400 text-xs font-semibold">Premium</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl font-bold text-white">
              {user.first_name} {user.last_name ?? ""}
            </h2>
            {user.is_verified && (
              <BadgeCheck className="w-5 h-5 text-blue-400" />
            )}
          </div>

          {user.username && (
            <p className="text-white/40 text-sm mb-3">@{user.username}</p>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white/5 rounded-2xl p-3 text-center"
              >
                <div className="text-xl mb-1">{stat.icon}</div>
                <div className="text-white font-bold text-lg">{stat.value}</div>
                <div className="text-white/40 text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit / View sections */}
      <div className="mx-4 mt-4 flex flex-col gap-3">
        {isEditing ? (
          <>
            {/* Bio edit */}
            <div className="glass-card rounded-2xl p-4">
              <label className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2 block">
                Bio
              </label>
              <textarea
                value={editData.bio}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                placeholder="Tell people about yourself..."
                maxLength={200}
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-white/30 resize-none focus:outline-none focus:border-[#ff3b5c]/50 text-sm"
              />
            </div>

            {/* Location edit */}
            <div className="glass-card rounded-2xl p-4">
              <label className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2 block">
                Location
              </label>
              <select
                value={editData.location}
                onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none text-sm appearance-none"
              >
                <option value="" className="bg-[#1c1c1e]">Select city</option>
                {ETHIOPIAN_CITIES.map((city) => (
                  <option key={city} value={city} className="bg-[#1c1c1e]">
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Interests edit */}
            <div className="glass-card rounded-2xl p-4">
              <label className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2 block">
                Interests ({editData.interests.length}/5)
              </label>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((interest) => {
                  const selected = editData.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        selected
                          ? "border-[#ff3b5c] bg-[#ff3b5c]/15 text-[#ff3b5c]"
                          : "border-white/10 bg-white/5 text-white/60"
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              loading={isSaving}
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </>
        ) : (
          <>
            {/* Bio */}
            {user.bio && (
              <div className="glass-card rounded-2xl p-4">
                <p className="text-white/70 text-sm leading-relaxed">{user.bio}</p>
              </div>
            )}

            {/* Details */}
            <div className="glass-card rounded-2xl p-4 flex flex-col gap-3">
              {user.age && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-white/40" />
                  <span className="text-white/70 text-sm">{user.age} years old</span>
                </div>
              )}
              {user.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-white/40" />
                  <span className="text-white/70 text-sm">{user.location}</span>
                </div>
              )}
              {user.looking_for && (
                <div className="flex items-center gap-3">
                  <Heart className="w-4 h-4 text-white/40" />
                  <span className="text-white/70 text-sm">
                    {lookingForLabels[user.looking_for as LookingFor]}
                  </span>
                </div>
              )}
            </div>

            {/* Interests */}
            {user.interests?.length > 0 && (
              <div className="glass-card rounded-2xl p-4">
                <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">
                  Interests
                </p>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((interest) => (
                    <span
                      key={interest}
                      className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#ff3b5c]/30 bg-[#ff3b5c]/10 text-[#ff3b5c]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Settings */}
            <div className="glass-card rounded-2xl overflow-hidden">
              {[
                { icon: Settings, label: "Settings", action: () => toast("Coming soon!") },
                { icon: Star, label: "Upgrade to Premium", action: () => toast("Coming soon! ⭐") },
              ].map(({ icon: Icon, label, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="flex items-center gap-4 px-4 py-4 w-full hover:bg-white/3 active:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                >
                  <Icon className="w-5 h-5 text-white/50" />
                  <span className="text-white/80 text-sm flex-1 text-left">{label}</span>
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </button>
              ))}
            </div>

            {/* Logout */}
            <Button
              variant="danger"
              size="md"
              fullWidth
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Log Out
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
