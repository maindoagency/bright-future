import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import type {
  DashboardData,
  LearnerProfile,
  MetaData,
  MentorMatch,
  ProgressData,
  ScholarshipMatch,
} from "../types";

const DEVICE_KEY = "brightfuture-device-id";

function defaultApiBase(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, "");
  }
  // Android emulator reaches host machine via 10.0.2.2
  if (Platform.OS === "android") {
    return "http://10.0.2.2:8765";
  }
  return "http://127.0.0.1:8765";
}

const API_BASE = defaultApiBase();

function randomId(): string {
  return `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function getDeviceId(): Promise<string> {
  let id = await AsyncStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = randomId();
    await AsyncStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const deviceId = await getDeviceId();
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Device-Id": deviceId,
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    const detail =
      data && typeof data === "object" && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${response.status})`;
    throw new Error(detail);
  }

  return data as T;
}

export const api = {
  health: () => request<{ status: string }>("/health/"),
  meta: () => request<MetaData>("/meta/"),
  getLearner: () => request<LearnerProfile>("/learner/me/"),
  saveLearner: (body: {
    name: string;
    school?: string;
    grade?: string;
    goal?: string;
    fields: string[];
    interests: string[];
  }) =>
    request<LearnerProfile>("/learner/me/", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  resetLearner: () =>
    request<{ detail: string }>("/learner/reset/", { method: "POST" }),
  dashboard: () => request<DashboardData>("/dashboard/"),
  mentors: (q = "") =>
    request<MentorMatch[]>(
      `/mentors/matches/${q ? `?q=${encodeURIComponent(q)}` : ""}`,
    ),
  connectMentor: (id: number) =>
    request<{ connected: boolean }>(`/mentors/${id}/connect/`, {
      method: "POST",
    }),
  disconnectMentor: (id: number) =>
    request<{ connected: boolean }>(`/mentors/${id}/connect/`, {
      method: "DELETE",
    }),
  scholarships: (q = "", savedOnly = false) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (savedOnly) params.set("saved_only", "1");
    const qs = params.toString();
    return request<ScholarshipMatch[]>(
      `/scholarships/matches/${qs ? `?${qs}` : ""}`,
    );
  },
  saveScholarship: (id: number) =>
    request<{ saved: boolean }>(`/scholarships/${id}/save/`, {
      method: "POST",
    }),
  unsaveScholarship: (id: number) =>
    request<{ saved: boolean }>(`/scholarships/${id}/save/`, {
      method: "DELETE",
    }),
  applyScholarship: (id: number) =>
    request<{ applied: boolean }>(`/scholarships/${id}/apply/`, {
      method: "POST",
    }),
  progress: () => request<ProgressData>("/progress/"),
  toggleMilestone: (id: number) =>
    request(`/milestones/${id}/toggle/`, { method: "POST" }),
};

export { API_BASE };
