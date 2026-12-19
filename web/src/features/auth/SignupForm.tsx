"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "./AuthContext";

export function SignupForm() {
  const router = useRouter();
  const { signup, googleLogin } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      await signup({ name: trimmedName, email: trimmedEmail, password });
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setError("");
    setIsSubmitting(true);

    try {
      await googleLogin(idToken, true);
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign up failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[380px]">
      <h1 className="text-[28px] font-bold tracking-tight text-[#0F172A]">
        Create Account
      </h1>
      <p className="mt-1.5 text-sm text-[#64748B]">
        Request access â€” an admin assigns your role after approval.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3.5">
        {/* Full Name */}
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
          >
            Full Name
          </label>
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded-xl border border-transparent bg-[#F1F4F6] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 transition-all focus:border-[#003B4A]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#003B4A]/15"
          />
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
          >
            Email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your mail"
            className="w-full rounded-xl border border-transparent bg-[#F1F4F6] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 transition-all focus:border-[#003B4A]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#003B4A]/15"
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="signup-password"
            className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-transparent bg-[#F1F4F6] py-3 pl-4 pr-11 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 transition-all focus:border-[#003B4A]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#003B4A]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#64748B] transition-colors hover:text-[#0F172A]"
            >
              {showPassword ? (
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"
                  />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                  />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#003B4A]/20 bg-[#E6F0F3] px-3.5 py-2.5 text-xs font-medium text-[#002B36]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full rounded-xl bg-[#003B4A] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(0,59,74,0.38)] transition-all hover:bg-[#002B36] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-5 flex items-center">
        <div className="flex-1 border-t border-[#E2E8F0]" />
        <span className="mx-3 shrink-0 text-xs font-medium text-[#64748B]">
          Or
        </span>
        <div className="flex-1 border-t border-[#E2E8F0]" />
      </div>

      {/* Real Google Sign-In */}
      <GoogleSignInButton
        onCredential={handleGoogleCredential}
        disabled={isSubmitting}
      />

      <p className="mt-5 text-center text-xs text-[#64748B]">
        Already have an account?
        <Link
          href="/login" scroll={false}
          className="ml-1 font-bold text-[#003B4A] transition-colors hover:text-[#002B36]"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}