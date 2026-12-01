import Link from "next/link";
import { SimplePage } from "@/components/simple-page";

export default function MentorPortalPage() {
  return (
    <SimplePage title="Mentor portal">
      <p>
        Manage requests, mentees and availability. Full mentor dashboard widgets
        continue in Release 1.
      </p>
      <p className="mt-4">
        <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
          Mentor login →
        </Link>
      </p>
    </SimplePage>
  );
}
