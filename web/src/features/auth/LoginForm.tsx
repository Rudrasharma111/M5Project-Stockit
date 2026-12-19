"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "./AuthContext";

export function LoginForm() {
  const router = useRouter();
  const { login, googleLogin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ email: trimmedEmail, password }, rememberMe);
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setError("");
    setIsSubmitting(true);

    try {
      await googleLogin(idToken, rememberMe);
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google login failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[380px]">
      <h1 className="text-[28px] font-bold tracking-tight text-[#0F172A]">
        Welcome Back!
      </h1>
      <p className="mt-1.5 text-sm text-[#64748B]">
        Please enter log in details below
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
          >
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your mail"
            className="w-full rounded-xl border border-transparent bg-[#F1F4F6] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 transition-all focus:border-[#0F3D3E]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/15"
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-transparent bg-[#F1F4F6] py-3 pl-4 pr-11 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 transition-all focus:border-[#0F3D3E]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/15"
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

        {/* Remember me */}
        <div className="flex items-center pt-0.5">
          <label className="inline-flex cursor-pointer select-none items-center gap-2">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="peer sr-only"
            />
            <span
              className={`flex h-4 w-4 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#0F3D3E]/30 ${
                rememberMe
                  ? "border-[#0F3D3E] bg-[#0F3D3E] text-white"
                  : "border-slate-300 bg-[#F1F4F6]"
              }`}
            >
              {rememberMe && (
                <svg
                  className="h-2.5 w-2.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </span>
            <span className="text-xs font-medium text-[#0F172A]">
              Remember me
            </span>
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#0F3D3E]/20 bg-[#E6F0F3] px-3.5 py-2.5 text-xs font-medium text-[#0A2E2F]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#0F3D3E] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(15,61,62,0.38)] transition-all hover:bg-[#0A2E2F] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting ? "Signing in..." : "Log in"}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-5 flex items-center">
        <div className="flex-grow border-t border-[#E2E8F0]" />
        <span className="mx-3 shrink-0 text-xs font-medium text-[#64748B]">
          Or
        </span>
        <div className="flex-grow border-t border-[#E2E8F0]" />
      </div>

      {/* Real Google Sign-In */}
      <GoogleSignInButton
        onCredential={handleGoogleCredential}
        disabled={isSubmitting}
      />

      <p className="mt-6 text-center text-xs text-[#64748B]">
        Don&apos;t have an account?
        <Link
          href="/signup" scroll={false}
          className="ml-1 font-bold text-[#0F3D3E] transition-colors hover:text-[#0A2E2F]"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}