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

export interface MentorMatch {
  id: string;
  name: string;
  title: string;
  organization: string;
  bio: string;
  availability: string;
  sessions_completed: number;
  location: string;
  fields: Field[];
  interests: Interest[];
  score: number;
  reasons: string[];
  connected?: boolean;
}

export interface ScholarshipMatch {
  id: string;
  name: string;
  provider: string;
  amount: string;
  deadline: string;
  eligibility: string;
  description: string;
  difficulty: "open" | "competitive" | "highly-competitive";
  fields: Field[];
  interests: Interest[];
  score: number;
  reasons: string[];
  saved?: boolean;
  applied?: boolean;
}

export interface Milestone {
  id: number;
  key: string;
  title: string;
  description: string;
  category: "mentor" | "scholarship" | "application" | "personal";
  completed: boolean;
  completed_at: string | null;
  sort_order: number;
}

export interface LearnerProfile {
  device_id: string;
  name: string;
  school: string;
  grade: string;
  goal: string;
  fields: Field[];
  interests: Interest[];
  onboarded: boolean;
  connected_mentor_ids: string[];
  saved_scholarship_ids: string[];
  applied_scholarship_ids: string[];
  milestones: Milestone[];
}

export interface DashboardData {
  learner: LearnerProfile;
  top_mentors: MentorMatch[];
  top_scholarships: ScholarshipMatch[];
  progress_percent: number;
  next_milestone: Milestone | null;
  connected_count: number;
  saved_count: number;
  applied_count: number;
}

export interface ProgressData {
  percent: number;
  completed_count: number;
  total_count: number;
  milestones: Milestone[];
  connected_mentors: MentorMatch[];
  applied_scholarships: ScholarshipMatch[];
  saved_count: number;
}

export interface MetaData {
  fields: { value: Field; label: string }[];
  interests: { value: Interest; label: string }[];
  grades: string[];
}

export interface JobListing {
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
}
