import { SimplePage } from "@/components/simple-page";

export default function HowItWorksPage() {
  return (
    <SimplePage title="How it works">
      <ol className="list-decimal space-y-3 pl-5">
        <li>Create a learner, mentor or provider account.</li>
        <li>Complete your profile so matching can use real eligibility signals.</li>
        <li>Discover ranked scholarships and mentors from the shared Django API.</li>
        <li>Apply, connect, and track progress in one place.</li>
      </ol>
    </SimplePage>
  );
}
