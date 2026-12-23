"use client"; // Needed for React state, router navigation, and window.gtag in Next.js App Router

import Link from "next/link";
import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/features/auth/AuthContext";

// Signup page supporting email/password registration and Google Sign-In
export default function SignupPage() {
  const router = useRouter();
  const { signup, googleLogin } = useAuth();

  // Controlled form inputs and request feedback state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Shared helper to handle auth loading, errors, analytics, and redirect
  async function runAuth(
    action: () => Promise<void>,
    eventName: "signup" | "login",
    method: "password" | "google",
    fallbackError: string
  ) {
    setError("");
    setLoading(true);
    try {
      await action();
      window.gtag?.("event", eventName, { method }); // Track signup/login method if GA4 is loaded
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : fallbackError);
    } finally {
      setLoading(false);
    }
  }

  // Handle email/password signup form submit without page reload
  function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    void runAuth(
      () => signup({ name: name.trim(), email: email.trim(), password }),
      "signup",
      "password",
      "Signup failed"
    );
  }

  // Handle Google ID token callback from GoogleSignInButton
  function handleGoogle(idToken: string) {
    void runAuth(() => googleLogin(idToken), "login", "google", "Google signup failed");
  }

  return (
    <div className="w-full max-w-[380px]">
      <h1 className="text-2xl font-bold text-[#0F172A]">Create Account</h1>
      <p className="mt-1 text-sm text-[#64748B]">Request access (admin assigns your role).</p>

      {/* Email and password signup form */}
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

        {/* Show API or validation error message when present */}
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

      {/* Google Sign-In option */}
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