export type Field =
  | "engineering"
  | "medicine"
  | "business"
  | "education"
  | "arts"
  | "technology"
  | "law"
  | "science";

export type Interest =
  | "career-guidance"
  | "applications"
  | "research"
  | "leadership"
  | "entrepreneurship"
  | "study-skills"
  | "networking"
  | "stem";

export interface LearnerProfile {
  name: string;
  school: string;
  grade: string;
  fields: Field[];
  interests: Interest[];
  goal: string;
  onboarded: boolean;
}

export interface Mentor {
  id: string;
  name: string;
  title: string;
  organization: string;
  fields: Field[];
  interests: Interest[];
  bio: string;
  availability: string;
  sessionsCompleted: number;
  location: string;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  amount: string;
  deadline: string;
  fields: Field[];
  interests: Interest[];
  eligibility: string;
  description: string;
  difficulty: "open" | "competitive" | "highly-competitive";
}

export interface ProgressMilestone {
  id: string;
  title: string;
  description: string;
  category: "mentor" | "scholarship" | "application" | "personal";
  completed: boolean;
  completedAt?: string;
}

export interface LearnerState {
  profile: LearnerProfile;
  connectedMentorIds: string[];
  savedScholarshipIds: string[];
  appliedScholarshipIds: string[];
  milestones: ProgressMilestone[];
}

export interface MatchResult<T> {
  item: T;
  score: number;
  reasons: string[];
}
