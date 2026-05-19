import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getAvatarUrl(
  userId: string | number,
  name: string,
  photoUrl?: string
): string {
  if (photoUrl) return photoUrl;
  // DiceBear avatars as fallback
  const seed = `${userId}-${name}`;
  return `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(seed)}&backgroundColor=1c1c1e`;
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

export const INTERESTS = [
  "Music 🎵",
  "Travel ✈️",
  "Food 🍕",
  "Sports ⚽",
  "Art 🎨",
  "Movies 🎬",
  "Books 📚",
  "Gaming 🎮",
  "Fitness 💪",
  "Coffee ☕",
  "Photography 📸",
  "Dancing 💃",
  "Cooking 👨‍🍳",
  "Nature 🌿",
  "Tech 💻",
  "Fashion 👗",
  "Hiking 🥾",
  "Yoga 🧘",
  "Business 💼",
  "Comedy 😂",
];

export const ETHIOPIAN_CITIES = [
  "Addis Ababa",
  "Dire Dawa",
  "Mekelle",
  "Gondar",
  "Hawassa",
  "Bahir Dar",
  "Dessie",
  "Jimma",
  "Jijiga",
  "Shashamane",
  "Bishoftu",
  "Sodo",
  "Arba Minch",
  "Hosaena",
  "Harar",
  "Dilla",
  "Nekemte",
  "Debre Birhan",
  "Asella",
  "Adama",
];

// Mock profiles for development (when backend is not available)
export const MOCK_PROFILES = [
  {
    id: "mock-1",
    first_name: "Selam",
    age: 24,
    bio: "Coffee lover ☕ | Addis native | Looking for genuine connections",
    location: "Addis Ababa",
    interests: ["Coffee ☕", "Music 🎵", "Travel ✈️"],
    photos: [],
    is_verified: true,
    is_premium: false,
    distance_km: 2,
    compatibility_score: 92,
  },
  {
    id: "mock-2",
    first_name: "Dawit",
    age: 27,
    bio: "Software engineer by day, musician by night 🎸",
    location: "Addis Ababa",
    interests: ["Tech 💻", "Music 🎵", "Gaming 🎮"],
    photos: [],
    is_verified: false,
    is_premium: true,
    distance_km: 5,
    compatibility_score: 85,
  },
  {
    id: "mock-3",
    first_name: "Hana",
    age: 22,
    bio: "Art student | Painting the world one canvas at a time 🎨",
    location: "Addis Ababa",
    interests: ["Art 🎨", "Photography 📸", "Nature 🌿"],
    photos: [],
    is_verified: true,
    is_premium: false,
    distance_km: 8,
    compatibility_score: 78,
  },
  {
    id: "mock-4",
    first_name: "Yonas",
    age: 29,
    bio: "Entrepreneur | Foodie | Let's grab injera together 🍽️",
    location: "Addis Ababa",
    interests: ["Food 🍕", "Business 💼", "Travel ✈️"],
    photos: [],
    is_verified: true,
    is_premium: true,
    distance_km: 3,
    compatibility_score: 88,
  },
  {
    id: "mock-5",
    first_name: "Tigist",
    age: 25,
    bio: "Fitness coach | Healthy living advocate 💪",
    location: "Addis Ababa",
    interests: ["Fitness 💪", "Yoga 🧘", "Cooking 👨‍🍳"],
    photos: [],
    is_verified: false,
    is_premium: false,
    distance_km: 12,
    compatibility_score: 71,
  },
];
