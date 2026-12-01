import Link from "next/link";
import { SimplePage } from "@/components/simple-page";

export default function ProviderPortalPage() {
  return (
    <SimplePage title="Provider portal">
      <p>
        Create scholarships, publish listings and review applications via the
        provider APIs.
      </p>
      <p className="mt-4">
        <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
          Provider login →
        </Link>
      </p>
    </SimplePage>
  );
}
