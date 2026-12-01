import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import i18n from "../i18n";
import type {
  DashboardData,
  LearnerProfile,
  MetaData,
  MentorMatch,
  ProgressData,
  ScholarshipMatch,
} from "../types";

const TOKEN_KEY = "bf_access_token";
const REFRESH_KEY = "bf_refresh_token";

function defaultApiBase(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (Platform.OS === "android") {
    return "http://10.0.2.2:8765";
  }
  return "http://127.0.0.1:8765";
}

const API_BASE = defaultApiBase();

async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setTokens(access: string, refresh: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, access);
  await AsyncStorage.setItem(REFRESH_KEY, refresh);
}

export async function clearTokens(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY]);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const lang = (i18n.language || "en").split("-")[0];
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Accept-Language": lang,
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const separator = path.includes("?") ? "&" : "?";
  const localizedPath = `${path}${separator}lang=${encodeURIComponent(lang)}`;
  const response = await fetch(`${API_BASE}/api/v1${localizedPath}`, {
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

/** Release-1 API surface used by the Expo app. */
export const api = {
  health: () => request<{ status: string }>("/health/"),
  googleConfig: () =>
    request<{ enabled: boolean; client_id: string; mock_allowed: boolean }>(
      "/auth/google/config/",
    ),
  login: async (email: string, password: string) => {
    const result = await request<{
      user: {
        email: string;
        first_name: string;
        primary_role: string;
        approval_status?: string;
      };
      tokens: { access: string; refresh: string } | null;
      detail?: string;
      approval_status?: string;
    }>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (result.tokens) {
      await setTokens(result.tokens.access, result.tokens.refresh);
    }
    return result;
  },
  register: async (payload: {
    email: string;
    password: string;
    first_name?: string;
    role?: string;
    preferred_language?: string;
  }) => {
    const result = await request<{
      user: {
        email: string;
        first_name: string;
        primary_role: string;
        approval_status?: string;
      };
      tokens: { access: string; refresh: string } | null;
      detail?: string;
    }>("/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (result.tokens) {
      await setTokens(result.tokens.access, result.tokens.refresh);
    }
    return result;
  },
  googleAuth: async (payload: {
    id_token: string;
    role?: string;
    preferred_language?: string;
  }) => {
    const result = await request<{
      user: {
        email: string;
        first_name: string;
        primary_role: string;
        approval_status?: string;
      };
      tokens: { access: string; refresh: string } | null;
      detail?: string;
      created?: boolean;
    }>("/auth/google/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (result.tokens) {
      await setTokens(result.tokens.access, result.tokens.refresh);
    }
    return result;
  },
  meta: async (): Promise<MetaData> => ({
    fields: [
      { value: "engineering", label: "Engineering" },
      { value: "medicine", label: "Medicine" },
      { value: "business", label: "Business" },
      { value: "education", label: "Education" },
      { value: "arts", label: "Arts & Design" },
      { value: "technology", label: "Technology" },
      { value: "law", label: "Law" },
      { value: "science", label: "Science" },
    ],
    interests: [
      { value: "career-guidance", label: "Career guidance" },
      { value: "applications", label: "Applications & essays" },
      { value: "research", label: "Research" },
      { value: "leadership", label: "Leadership" },
      { value: "entrepreneurship", label: "Entrepreneurship" },
      { value: "study-skills", label: "Study skills" },
      { value: "networking", label: "Networking" },
      { value: "stem", label: "STEM pathways" },
    ],
    grades: [
      "Grade 10",
      "Grade 11",
      "Grade 12",
      "Gap year",
      "First-year university",
    ],
  }),
  getLearner: async (): Promise<LearnerProfile> => {
    const profile = await request<{
      display_name: string;
      school_name: string;
      grade_or_year: string;
      goal: string;
      fields: string[];
      interests: string[];
      onboarding_completed_at: string | null;
    }>("/learners/me/");
    return {
      device_id: "jwt",
      name: profile.display_name,
      school: profile.school_name,
      grade: profile.grade_or_year,
      goal: profile.goal,
      fields: profile.fields as LearnerProfile["fields"],
      interests: profile.interests as LearnerProfile["interests"],
      onboarded: Boolean(profile.onboarding_completed_at),
      connected_mentor_ids: [],
      saved_scholarship_ids: [],
      applied_scholarship_ids: [],
      milestones: [],
    };
  },
  saveLearner: async (body: {
    name: string;
    school?: string;
    grade?: string;
    goal?: string;
    fields: string[];
    interests: string[];
  }) => {
    await request("/learners/me/onboarding/", {
      method: "POST",
      body: JSON.stringify({
        display_name: body.name,
        school_name: body.school || "",
        grade_or_year: body.grade || "",
        goal: body.goal || "",
        fields: body.fields,
        interests: body.interests,
      }),
    });
    return api.getLearner();
  },
  mentors: async (q = "") => {
    const rows = await request<
      Array<{
        id: string;
        name: string;
        title: string;
        organisation_name: string;
        bio: string;
        availability_summary: string;
        sessions_completed: number;
        location: string;
        fields: string[];
        interests: string[];
        score: number;
        reasons: string[];
      }>
    >("/mentors/matches/");
    return rows
      .filter((m) =>
        q
          ? `${m.name} ${m.title} ${m.organisation_name} ${m.bio}`
              .toLowerCase()
              .includes(q.toLowerCase())
          : true,
      )
      .map(
        (m): MentorMatch => ({
          id: m.id,
          name: m.name,
          title: m.title,
          organization: m.organisation_name,
          bio: m.bio,
          availability: m.availability_summary,
          sessions_completed: m.sessions_completed,
          location: m.location,
          fields: m.fields as MentorMatch["fields"],
          interests: m.interests as MentorMatch["interests"],
          score: m.score,
          reasons: m.reasons,
          connected: false,
        }),
      );
  },
  scholarships: async (q = "", _savedOnly = false) => {
    const rows = await request<
      Array<{
        id: string;
        title: string;
        provider_name: string;
        amount_display: string;
        deadline_at: string | null;
        eligibility_summary: string;
        description: string;
        difficulty: string;
        fields_of_study: string[];
        interests: string[];
        score: number;
        reasons: string[];
      }>
    >("/scholarships/matches/");
    return rows
      .filter((s) =>
        q
          ? `${s.title} ${s.provider_name} ${s.description}`
              .toLowerCase()
              .includes(q.toLowerCase())
          : true,
      )
      .map(
        (s): ScholarshipMatch => ({
          id: s.id,
          name: s.title,
          provider: s.provider_name,
          amount: s.amount_display,
          deadline: (s.deadline_at || "").slice(0, 10),
          eligibility: s.eligibility_summary,
          description: s.description,
          difficulty:
            (s.difficulty as ScholarshipMatch["difficulty"]) || "open",
          fields: s.fields_of_study as ScholarshipMatch["fields"],
          interests: s.interests as ScholarshipMatch["interests"],
          score: s.score,
          reasons: s.reasons,
          saved: false,
          applied: false,
        }),
      );
  },
  connectMentor: async (mentorId: string) =>
    request("/mentorships/requests/", {
      method: "POST",
      body: JSON.stringify({ mentor_id: mentorId }),
    }),
  disconnectMentor: async (_mentorId: string) => ({ connected: false }),
  toggleSaveScholarship: async (id: string) =>
    request(`/scholarships/${id}/save/`, { method: "POST" }),
  unsaveScholarship: async (id: string) =>
    request(`/scholarships/${id}/save/`, { method: "DELETE" }),
  applyScholarship: async (id: string) =>
    request("/applications/", {
      method: "POST",
      body: JSON.stringify({ scholarship_id: id }),
    }),
  resetLearner: async () => {
    await clearTokens();
    return { detail: "Logged out" };
  },
  toggleMilestone: async (_id: number) => ({}),
  dashboard: async (): Promise<DashboardData> => {
    const [learner, mentors, scholarships] = await Promise.all([
      api.getLearner(),
      api.mentors(),
      api.scholarships(),
    ]);
    return {
      learner,
      top_mentors: mentors.slice(0, 3),
      top_scholarships: scholarships.slice(0, 3),
      progress_percent: learner.onboarded ? 17 : 0,
      next_milestone: null,
      connected_count: 0,
      saved_count: 0,
      applied_count: 0,
    };
  },
  progress: async (): Promise<ProgressData> => ({
    percent: 17,
    completed_count: 1,
    total_count: 6,
    milestones: [],
    connected_mentors: [],
    applied_scholarships: [],
    saved_count: 0,
  }),
  jobliftFlags: () =>
    request<{ joblift_coming_soon: boolean; joblift_enabled: boolean }>(
      "/joblift/flags/",
    ),
  jobliftEarlyAccess: (payload: {
    name: string;
    email: string;
    country?: string;
    preferred_language?: string;
    intent: "job_seeker" | "employer" | "partner";
    consent_communications: boolean;
  }) =>
    request<{ id: string }>("/joblift/early-access/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  jobs: () =>
    request<
      Array<{
        id: string;
        title: string;
        description: string;
        business_name: string;
        city: string;
        country: string;
        employment_type: string;
        working_arrangement: string;
        salary_min: string | null;
        salary_max: string | null;
        currency: string;
      }>
    >("/jobs/"),
};

export { API_BASE };
