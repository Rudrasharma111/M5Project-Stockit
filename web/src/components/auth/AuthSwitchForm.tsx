"use client";
import { trackEvent } from "@/lib/analytics";

import { useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/features/auth/AuthContext";

type AuthMode = "login" | "signup";

export function AuthSwitchForm() {
  const pathname = usePathname();
  const router = useRouter();
  const { login, signup, googleLogin } = useAuth();

  const [mode, setMode] = useState<AuthMode>(() =>
    pathname === "/signup" ? "signup" : "login",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = mode === "signup";

  useEffect(() => {
    const handlePopState = () => {
      setError("");
      setMode(window.location.pathname === "/signup" ? "signup" : "login");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function switchMode(next: AuthMode) {
    if (next === mode) return;
    setError("");
    setMode(next);
    window.history.pushState(null, "", next === "signup" ? "/signup" : "/login");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (isSignup && trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (isSignup ? password.length < 8 : !password) {
      setError(
        isSignup
          ? "Password must be at least 8 characters."
          : "Please enter your password.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      if (isSignup) {
        await signup({ name: trimmedName, email: trimmedEmail, password });
      } else {
        await login({ email: trimmedEmail, password }, rememberMe);
        trackEvent("login", { method: "password" });
      }
      router.push("/items");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isSignup
            ? "Signup failed"
            : "Login failed",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setError("");
    setIsSubmitting(true);

    try {
      await googleLogin(idToken, isSignup ? true : rememberMe);
      trackEvent("login", { method: "google" });
      router.push("/items");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isSignup
            ? "Google sign up failed"
            : "Google login failed",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex w-full max-w-[380px] flex-col justify-start sm:min-h-[560px]">
      {/* Fixed-height header so heading never shifts vertically */}
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-[#0F172A]">
          {isSignup ? "Create Account" : "Welcome Back!"}
        </h1>
        <p className="mt-1.5 min-h-[20px] text-sm text-[#64748B]">
          {isSignup
            ? "Request access (admin assigns your role)."
            : "Please enter log in details below"}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6">
        {/* Full Name: smooth expand/collapse (only in signup) */}
        <div
          aria-hidden={!isSignup}
          className={`grid transition-all duration-300 ease-out ${
            isSignup
              ? "mb-4 grid-rows-[1fr] opacity-100"
              : "pointer-events-none mb-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0 overflow-hidden px-0.5 pb-0.5">
            <label
              htmlFor="auth-name"
              className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
            >
              Full Name
            </label>
            <input
              id="auth-name"
              name="name"
              type="text"
              autoComplete="name"
              tabIndex={isSignup ? 0 : -1}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-transparent bg-[#F1F4F6] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 transition-all focus:border-[#0F3D3E]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/15"
            />
          </div>
        </div>

        {/* Email: stays mounted */}
        <div className="mb-4 px-0.5">
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
          >
            Email
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your mail"
            className="w-full rounded-xl border border-transparent bg-[#F1F4F6] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#64748B]/75 transition-all focus:border-[#0F3D3E]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/15"
          />
        </div>

        {/* Password: stays mounted */}
        <div className="mb-4 px-0.5">
          <label
            htmlFor="auth-password"
            className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isSignup ? "Minimum 8 characters" : "Enter your password"
              }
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

        {/* Remember me: smooth expand/collapse (only in login) */}
        <div
          aria-hidden={isSignup}
          className={`grid transition-all duration-300 ease-out ${
            !isSignup
              ? "mb-4 grid-rows-[1fr] opacity-100"
              : "pointer-events-none mb-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0 overflow-hidden px-0.5 py-0.5">
            <label className="inline-flex cursor-pointer select-none items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                tabIndex={isSignup ? -1 : 0}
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
        </div>

        {/* Error banner */}
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-[#0F3D3E]/20 bg-[#E6F0F3] px-3.5 py-2.5 text-xs font-medium text-[#0A2E2F]"
          >
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#0F3D3E] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(15,61,62,0.38)] transition-all hover:bg-[#0A2E2F] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting
            ? isSignup
              ? "Creating account..."
              : "Signing in..."
            : isSignup
              ? "Create account"
              : "Log in"}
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

      {/* Google button: stays mounted continuously (zero reload/flicker) */}
      <GoogleSignInButton
        onCredential={handleGoogleCredential}
        disabled={isSubmitting}
      />

      {/* In-place toggle link */}
      <p className="mt-5 text-center text-xs text-[#64748B]">
        {isSignup ? "Already have an account?" : "Don't have an account?"}
        <button
          type="button"
          onClick={() => switchMode(isSignup ? "login" : "signup")}
          className="ml-1 cursor-pointer font-bold text-[#0F3D3E] transition-colors hover:text-[#0A2E2F]"
        >
          {isSignup ? "Log in" : "Sign Up"}
        </button>
      </p>
    </div>
  );
}