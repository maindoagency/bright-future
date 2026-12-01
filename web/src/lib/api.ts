const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8765";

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
    throw new Error(detail);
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
  scholarships: (lang?: string) =>
    request<Scholarship[]>("/scholarships/", {}, null, lang),
  mentors: (lang?: string) => request<MentorPublic[]>("/mentors/", {}, null, lang),
  login: (email: string, password: string) =>
    request<{ user: AuthUser; tokens: Tokens }>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: RegisterPayload) =>
    request<{ user: AuthUser; tokens: Tokens }>("/auth/register/", {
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

export { API_BASE };
