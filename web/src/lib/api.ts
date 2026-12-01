import type { AppLocale } from "@/i18n/routing";

function resolveApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api/bf`;
  }
  return "http://127.0.0.1:8765";
}

export type ApiError = { detail: string };

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
  lang?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (lang) headers["Accept-Language"] = lang;

  const separator = path.includes("?") ? "&" : "?";
  const localizedPath = lang ? `${path}${separator}lang=${encodeURIComponent(lang)}` : path;
  const API_BASE = resolveApiBase();

  const res = await fetch(`${API_BASE}/api/v1${localizedPath}`, {
    ...options,
    headers,
  });
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      data && typeof data === "object" && "detail" in data
        ? String((data as ApiError).detail)
        : `Request failed (${res.status})`;
    const err = new Error(detail) as Error & {
      status?: number;
      payload?: unknown;
    };
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data as T;
}

export const api = {
  health: () => request<{ status: string }>("/health/"),
  languages: () =>
    request<{
      default: string;
      languages: { code: string; native_name: string }[];
    }>("/auth/languages/"),
  googleConfig: () =>
    request<{ enabled: boolean; client_id: string; mock_allowed: boolean }>(
      "/auth/google/config/",
    ),
  googleAuth: (payload: {
    id_token: string;
    role?: RegisterPayload["role"];
    preferred_language?: AppLocale;
    organisation_name?: string;
  }) =>
    request<AuthResult>("/auth/google/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  scholarships: (lang?: string) =>
    request<Scholarship[]>("/scholarships/", {}, null, lang),
  mentors: (lang?: string) => request<MentorPublic[]>("/mentors/", {}, null, lang),
  login: (email: string, password: string) =>
    request<AuthResult>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: RegisterPayload) =>
    request<AuthResult>("/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: (token: string) => request<AuthUser>("/auth/me/", {}, token),
  setLanguage: (token: string, preferred_language: string) =>
    request<AuthUser>(
      "/accounts/me/language/",
      {
        method: "PATCH",
        body: JSON.stringify({ preferred_language }),
      },
      token,
    ),
  scholarshipMatches: (token: string, lang?: string) =>
    request<MatchedScholarship[]>("/scholarships/matches/", {}, token, lang),
  mentorMatches: (token: string, lang?: string) =>
    request<MatchedMentor[]>("/mentors/matches/", {}, token, lang),
  jobliftFlags: () =>
    request<{ joblift_coming_soon: boolean; joblift_enabled: boolean }>(
      "/joblift/flags/",
    ),
  jobliftEarlyAccess: (payload: EarlyAccessPayload) =>
    request<{ id: string }>("/joblift/early-access/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  jobs: (lang?: string) => request<JobListing[]>("/jobs/", {}, null, lang),
  jobMatches: (token: string, lang?: string) =>
    request<MatchedJob[]>("/jobs/matches/", {}, token, lang),
  activateJobSeeker: (token: string) =>
    request<{ id: string }>("/jobseekers/activate/", { method: "POST" }, token),
  pendingUsers: (token: string) =>
    request<AdminUser[]>("/platform-admin/users/pending/", {}, token),
  approveUser: (token: string, userId: string, note = "") =>
    request<AdminUser>(
      `/platform-admin/users/${userId}/approve/`,
      { method: "POST", body: JSON.stringify({ note }) },
      token,
    ),
  rejectUser: (token: string, userId: string, note = "") =>
    request<AdminUser>(
      `/platform-admin/users/${userId}/reject/`,
      { method: "POST", body: JSON.stringify({ note }) },
      token,
    ),
};

export type EarlyAccessPayload = {
  name: string;
  email: string;
  country?: string;
  preferred_language?: string;
  intent: "job_seeker" | "employer" | "partner";
  consent_communications: boolean;
};

export type JobListing = {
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
  translation_status?: string;
};

export type MatchedJob = JobListing & {
  score: number;
  reasons: string[];
  skills_matched: string[];
  skills_missing: string[];
};

export type Tokens = { access: string; refresh: string };

export type AuthUser = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  primary_role: string;
  roles: string[];
  preferred_language?: string;
  approval_status?: "pending" | "approved" | "rejected";
  auth_provider?: string;
  email_verified?: boolean;
};

export type AuthResult = {
  user: AuthUser;
  tokens: Tokens | null;
  detail?: string;
  approval_status?: string;
  created?: boolean;
};

export type RegisterPayload = {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role: "learner" | "mentor" | "scholarship_provider";
  preferred_language?: "en" | "pt" | "es" | "fr";
  organisation_name?: string;
};

export type Scholarship = {
  id: string;
  title: string;
  description: string;
  provider_name: string;
  amount_display: string;
  deadline_at: string | null;
  country: string;
  locale?: string;
  translation_status?: string;
};

export type MatchedScholarship = Scholarship & {
  score: number;
  reasons: string[];
};

export type MentorPublic = {
  id: string;
  name: string;
  headline: string;
  bio: string;
  location: string;
  organisation_name: string;
  title: string;
};

export type MatchedMentor = MentorPublic & {
  score: number;
  reasons: string[];
};

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  primary_role: string;
  preferred_language: string;
  auth_provider: string;
  approval_status: string;
  email_verified: boolean;
  is_active: boolean;
  created_at: string;
};

export { resolveApiBase as getApiBase };
export const API_BASE = resolveApiBase();
