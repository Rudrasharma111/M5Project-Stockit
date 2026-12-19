"use client";

import { useCallback, useEffect, useRef } from "react";
import Script from "next/script";

interface GoogleCredentialResponse {
  credential?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              logo_alignment?: "left" | "center";
              width?: number;
            },
          ) => void;
        };
      };
    };
  }
}

let gsiInitialized = false;
let activeCredentialCallback: ((idToken: string) => void) | null = null;

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => void;
  disabled?: boolean;
}

export function GoogleSignInButton({
  onCredential,
  disabled = false,
}: GoogleSignInButtonProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastWidthRef = useRef<number>(0);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    activeCredentialCallback = onCredential;
  }, [onCredential]);

  const renderGoogleButton = useCallback(() => {
    if (
      !clientId ||
      !wrapperRef.current ||
      !containerRef.current ||
      !window.google?.accounts?.id
    ) {
      return;
    }

    if (!gsiInitialized) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential && activeCredentialCallback) {
            activeCredentialCallback(response.credential);
          }
        },
      });
      gsiInitialized = true;
    }

    const measuredWidth = wrapperRef.current.offsetWidth;
    if (measuredWidth < 120) return;

    const targetWidth = Math.min(400, Math.max(200, measuredWidth));
    if (
      Math.abs(targetWidth - lastWidthRef.current) < 4 &&
      containerRef.current.childElementCount > 0
    ) {
      return;
    }

    lastWidthRef.current = targetWidth;
    containerRef.current.innerHTML = "";

    window.google.accounts.id.renderButton(containerRef.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "center",
      width: targetWidth,
    });
  }, [clientId]);

  useEffect(() => {
    renderGoogleButton();

    const el = wrapperRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      renderGoogleButton();
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [renderGoogleButton]);

  if (!clientId) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F4F6]/60 px-4 py-2.5 text-center text-xs text-[#64748B]">
        Set{" "}
        <code className="font-mono font-semibold text-[#0F172A]">
          NEXT_PUBLIC_GOOGLE_CLIENT_ID
        </code>{" "}
        in web/.env.local to enable Google Sign-In.
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={renderGoogleButton}
      />
      <div
        ref={wrapperRef}
        className={`flex min-h-[44px] w-full justify-center ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <div ref={containerRef} />
      </div>
    </>
  );
}