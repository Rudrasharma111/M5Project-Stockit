"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/features/auth/AuthContext";
import { trackEvent } from "@/lib/analytics";

export default function SignupPage() {
  const router = useRouter();
  const { signup, googleLogin } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup({ name: name.trim(), email: email.trim(), password });
      trackEvent("signup", { method: "password" });
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle(idToken: string) {
    setError("");
    setLoading(true);

    try {
      await googleLogin(idToken, true);
      trackEvent("login", { method: "google" });
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[380px]">
      <h1 className="text-2xl font-bold text-[#0F172A]">Create Account</h1>
      <p className="mt-1 text-sm text-[#64748B]">Request access (admin assigns your role).</p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <input
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className="w-full rounded-xl bg-[#F1F4F6] px-4 py-3 text-sm"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-xl bg-[#F1F4F6] px-4 py-3 text-sm"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 8 chars)"
          className="w-full rounded-xl bg-[#F1F4F6] px-4 py-3 text-sm"
        />
        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#0F3D3E] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="my-4 border-t border-slate-200" />
      <GoogleSignInButton onCredential={handleGoogle} disabled={loading} />

      <p className="mt-5 text-center text-xs text-[#64748B]">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-[#0F3D3E]">
          Log in
        </Link>
      </p>
    </div>
  );
}
