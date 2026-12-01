"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api, type RegisterPayload } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<RegisterPayload["role"]>("learner");
  const [form, setForm] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    organisation_name: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await api.register({
        ...form,
        role,
        organisation_name:
          role === "scholarship_provider" ? form.organisation_name : undefined,
      });
      localStorage.setItem("bf_access", result.tokens.access);
      localStorage.setItem("bf_refresh", result.tokens.refresh);
      localStorage.setItem("bf_role", result.user.primary_role);
      router.push(
        role === "mentor"
          ? "/mentor"
          : role === "scholarship_provider"
            ? "/provider"
            : "/dashboard",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        Create your account
      </h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm font-medium">
          I am a
          <select
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            value={role}
            onChange={(e) => setRole(e.target.value as RegisterPayload["role"])}
          >
            <option value="learner">Learner</option>
            <option value="mentor">Mentor</option>
            <option value="scholarship_provider">Scholarship provider</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            First name
            <input
              className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            />
          </label>
          <label className="block text-sm font-medium">
            Last name
            <input
              className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            required
            minLength={8}
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        {role === "scholarship_provider" ? (
          <label className="block text-sm font-medium">
            Organisation name
            <input
              required
              className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
              value={form.organisation_name}
              onChange={(e) =>
                setForm({ ...form, organisation_name: e.target.value })
              }
            />
          </label>
        ) : null}
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--bf-teal)] py-2.5 font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
      <p className="mt-4 text-sm text-[var(--bf-muted)]">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
          Log in
        </Link>
      </p>
    </div>
  );
}
