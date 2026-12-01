const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8765";

export type ApiError = { detail: string };

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}/api/v1${path}`, { ...options, headers });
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
  scholarships: () => request<Scholarship[]>("/scholarships/", {}, null),
  mentors: () => request<MentorPublic[]>("/mentors/", {}, null),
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
  scholarshipMatches: (token: string) =>
    request<MatchedScholarship[]>("/scholarships/matches/", {}, token),
  mentorMatches: (token: string) =>
    request<MatchedMentor[]>("/mentors/matches/", {}, token),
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
};

export type RegisterPayload = {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role: "learner" | "mentor" | "scholarship_provider";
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
