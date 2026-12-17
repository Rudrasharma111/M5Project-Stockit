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

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => void;
  disabled?: boolean;
}

export function GoogleSignInButton({
  onCredential,
  disabled = false,
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onCredential);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  const renderGoogleButton = useCallback(() => {
    if (!clientId || !containerRef.current || !window.google?.accounts?.id) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (response.credential) {
          callbackRef.current(response.credential);
        }
      },
    });

    containerRef.current.innerHTML = "";
    const width = Math.min(380, Math.max(200, containerRef.current.clientWidth || 380));

    window.google.accounts.id.renderButton(containerRef.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "left",
      width,
    });
  }, [clientId]);

  useEffect(() => {
    renderGoogleButton();
  }, [renderGoogleButton]);

  if (!clientId) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F4F6]/60 px-4 py-2.5 text-center text-xs text-[#64748B]">
        Google Sign-In ke liye{" "}
        <code className="font-mono font-semibold text-[#0F172A]">
          NEXT_PUBLIC_GOOGLE_CLIENT_ID
        </code>{" "}
        set karein (web/.env.local).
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
        className={`flex min-h-[44px] w-full justify-center ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <div ref={containerRef} className="flex w-full justify-center" />
      </div>
    </>
  );
}