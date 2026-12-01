import Link from "next/link";
import { SimplePage } from "@/components/simple-page";

export default function ForProvidersPage() {
  return (
    <SimplePage title="For scholarship providers">
      <p>
        Publish scholarships, review applications and reach eligible learners —
        with organisation-scoped access control.
      </p>
      <p className="mt-4">
        <Link href="/register" className="font-semibold text-[var(--bf-teal)]">
          Register as a provider →
        </Link>
      </p>
    </SimplePage>
  );
}
