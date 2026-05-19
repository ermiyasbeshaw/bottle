"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Check } from "lucide-react";
import { useTelegram } from "@/hooks/useTelegram";
import { useAppStore } from "@/store/useAppStore";
import { completeOnboarding } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { INTERESTS, ETHIOPIAN_CITIES } from "@/lib/utils";
import type { Gender, LookingFor, OnboardingData } from "@/types";
import toast from "react-hot-toast";

const TOTAL_STEPS = 5;

export function OnboardingScreen() {
  const { haptic } = useTelegram();
  const { setCurrentUser, setCurrentView, currentUser } = useAppStore();

  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<Partial<OnboardingData>>({
    bio: "",
    age: undefined,
    gender: undefined,
    looking_for: undefined,
    location: "",
    interests: [],
  });

  function next() {
    haptic.impact("light");
    if (step < TOTAL_STEPS - 1) setStep((s) => s + 1);
  }

  function back() {
    haptic.impact("light");
    if (step > 0) setStep((s) => s - 1);
  }

  function toggleInterest(interest: string) {
    haptic.selection();
    const current = data.interests || [];
    if (current.includes(interest)) {
      setData({ ...data, interests: current.filter((i) => i !== interest) });
    } else if (current.length < 5) {
      setData({ ...data, interests: [...current, interest] });
    }
  }

  async function handleSubmit() {
    if (!data.bio || !data.age || !data.gender || !data.looking_for || !data.location) {
      toast.error("Please fill in all fields");
      return;
    }
    setIsLoading(true);
    try {
      const updated = await completeOnboarding(data as OnboardingData);
      setCurrentUser(updated);
      haptic.success();
      setCurrentView("discover");
    } catch (err) {
      console.error(err);
      // Dev mode: skip backend
      if (process.env.NODE_ENV === "development") {
        haptic.success();
        setCurrentView("discover");
      } else {
        haptic.error();
        toast.error("Failed to save profile. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  const canProceed = () => {
    switch (step) {
      case 0: return (data.bio?.length ?? 0) >= 10;
      case 1: return !!data.age && data.age >= 18 && data.age <= 80;
      case 2: return !!data.gender;
      case 3: return !!data.looking_for;
      case 4: return !!data.location && (data.interests?.length ?? 0) >= 1;
      default: return false;
    }
  };

  const steps = [
    {
      title: "Tell us about yourself",
      subtitle: "Write a short bio to introduce yourself",
      content: (
        <div className="flex flex-col gap-4">
          <textarea
            value={data.bio}
            onChange={(e) => setData({ ...data, bio: e.target.value })}
            placeholder="I'm a coffee lover from Addis Ababa who enjoys..."
            maxLength={200}
            rows={4}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-white/30 resize-none focus:outline-none focus:border-[#ff3b5c]/50 text-sm leading-relaxed"
          />
          <p className="text-right text-white/30 text-xs">
            {data.bio?.length ?? 0}/200
          </p>
        </div>
      ),
    },
    {
      title: "How old are you?",
      subtitle: "You must be 18 or older to use Bottle",
      content: (
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setData({ ...data, age: Math.max(18, (data.age ?? 18) - 1) })}
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white text-xl active:scale-95 transition-transform"
            >
              −
            </button>
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#ff3b5c]/20 to-[#ff6b35]/20 border border-[#ff3b5c]/30 flex items-center justify-center">
              <span className="text-4xl font-bold text-white">
                {data.age ?? 18}
              </span>
            </div>
            <button
              onClick={() => setData({ ...data, age: Math.min(80, (data.age ?? 18) + 1) })}
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white text-xl active:scale-95 transition-transform"
            >
              +
            </button>
          </div>
          <p className="text-white/40 text-sm">Tap to adjust your age</p>
        </div>
      ),
    },
    {
      title: "What's your gender?",
      subtitle: "This helps us find better matches for you",
      content: (
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { value: "male", label: "Man", emoji: "👨" },
              { value: "female", label: "Woman", emoji: "👩" },
              { value: "non_binary", label: "Non-binary", emoji: "🧑" },
              { value: "prefer_not_to_say", label: "Prefer not to say", emoji: "🤐" },
            ] as { value: Gender; label: string; emoji: string }[]
          ).map((g) => (
            <button
              key={g.value}
              onClick={() => { haptic.selection(); setData({ ...data, gender: g.value }); }}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-200 ${
                data.gender === g.value
                  ? "border-[#ff3b5c] bg-[#ff3b5c]/10 text-white"
                  : "border-white/10 bg-white/5 text-white/60"
              }`}
            >
              <span className="text-3xl">{g.emoji}</span>
              <span className="text-sm font-medium">{g.label}</span>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "What are you looking for?",
      subtitle: "Be honest — it helps everyone",
      content: (
        <div className="flex flex-col gap-3">
          {(
            [
              { value: "relationship", label: "Serious relationship", emoji: "💑", desc: "Looking for something real" },
              { value: "friendship", label: "Friendship", emoji: "🤝", desc: "Just want to meet new people" },
              { value: "casual", label: "Casual dating", emoji: "😊", desc: "Keeping it light and fun" },
              { value: "networking", label: "Networking", emoji: "💼", desc: "Professional connections" },
            ] as { value: LookingFor; label: string; emoji: string; desc: string }[]
          ).map((opt) => (
            <button
              key={opt.value}
              onClick={() => { haptic.selection(); setData({ ...data, looking_for: opt.value }); }}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 text-left ${
                data.looking_for === opt.value
                  ? "border-[#ff3b5c] bg-[#ff3b5c]/10"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <span className="text-2xl">{opt.emoji}</span>
              <div>
                <p className="text-white font-medium text-sm">{opt.label}</p>
                <p className="text-white/40 text-xs">{opt.desc}</p>
              </div>
              {data.looking_for === opt.value && (
                <Check className="w-5 h-5 text-[#ff3b5c] ml-auto" />
              )}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Where are you?",
      subtitle: "Pick your city and up to 5 interests",
      content: (
        <div className="flex flex-col gap-5">
          <div>
            <label className="text-white/60 text-xs font-medium mb-2 block">
              Your city
            </label>
            <select
              value={data.location}
              onChange={(e) => setData({ ...data, location: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#ff3b5c]/50 text-sm appearance-none"
            >
              <option value="" className="bg-[#1c1c1e]">Select your city</option>
              {ETHIOPIAN_CITIES.map((city) => (
                <option key={city} value={city} className="bg-[#1c1c1e]">
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-white/60 text-xs font-medium mb-2 block">
              Interests ({data.interests?.length ?? 0}/5)
            </label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => {
                const selected = data.interests?.includes(interest);
                return (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${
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
        </div>
      ),
    },
  ];

  const currentStep = steps[step];

  return (
    <div className="fixed inset-0 bg-[#0f0f0f] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <button
          onClick={back}
          className={`w-10 h-10 rounded-full bg-white/10 flex items-center justify-center transition-opacity ${
            step === 0 ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>

        {/* Progress dots */}
        <div className="flex gap-2">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step
                  ? "w-6 bg-[#ff3b5c]"
                  : i < step
                  ? "w-3 bg-[#ff3b5c]/50"
                  : "w-3 bg-white/20"
              }`}
            />
          ))}
        </div>

        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scroll-area px-5 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="flex flex-col gap-6"
          >
            <div>
              <h2 className="text-2xl font-bold text-white leading-tight">
                {currentStep.title}
              </h2>
              <p className="text-white/50 text-sm mt-1">{currentStep.subtitle}</p>
            </div>
            {currentStep.content}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="px-5 pb-8 pt-4">
        {step < TOTAL_STEPS - 1 ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canProceed()}
            onClick={next}
          >
            Continue
            <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canProceed()}
            loading={isLoading}
            onClick={handleSubmit}
          >
            Complete Profile 🎉
          </Button>
        )}
      </div>
    </div>
  );
}
