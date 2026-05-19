import axios, { AxiosInstance, AxiosError } from "axios";
import type {
  AuthResponse,
  UserProfile,
  DiscoverProfile,
  Match,
  Message,
  OnboardingData,
  ApiResponse,
} from "@/types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── Axios instance ────────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("bottle_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("bottle_token");
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function authenticateWithTelegram(
  initData: string
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/telegram", {
    init_data: initData,
  });
  return data;
}

// ── Profile ───────────────────────────────────────────────────────────────────

export async function getMyProfile(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>("/users/me");
  return data;
}

export async function updateProfile(
  updates: Partial<OnboardingData>
): Promise<UserProfile> {
  const { data } = await api.patch<UserProfile>("/users/me", updates);
  return data;
}

export async function completeOnboarding(
  onboardingData: OnboardingData
): Promise<UserProfile> {
  const { data } = await api.post<UserProfile>(
    "/users/me/onboarding",
    onboardingData
  );
  return data;
}

export async function uploadPhoto(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post<{ url: string }>(
    "/users/me/photos",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );
  return data;
}

// ── Discovery ─────────────────────────────────────────────────────────────────

export async function getDiscoverProfiles(): Promise<DiscoverProfile[]> {
  const { data } = await api.get<DiscoverProfile[]>("/discover");
  return data;
}

export async function swipeProfile(
  targetId: string,
  action: "like" | "pass"
): Promise<{ matched: boolean; match_id?: string }> {
  const { data } = await api.post<{ matched: boolean; match_id?: string }>(
    `/discover/swipe`,
    { target_id: targetId, action }
  );
  return data;
}

// ── Matches ───────────────────────────────────────────────────────────────────

export async function getMatches(): Promise<Match[]> {
  const { data } = await api.get<Match[]>("/matches");
  return data;
}

export async function getMessages(matchId: string): Promise<Message[]> {
  const { data } = await api.get<Message[]>(`/matches/${matchId}/messages`);
  return data;
}

export async function sendMessage(
  matchId: string,
  content: string
): Promise<Message> {
  const { data } = await api.post<Message>(
    `/matches/${matchId}/messages`,
    { content }
  );
  return data;
}

// ── Utility ───────────────────────────────────────────────────────────────────

export function setAuthToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("bottle_token", token);
  }
}

export function clearAuthToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("bottle_token");
  }
}

export function getAuthToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("bottle_token");
  }
  return null;
}

export { api };
