"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5">
      <div className="pointer-events-none absolute inset-0 grade-bg" />
      <div className="panel glow-ring relative w-full max-w-md p-8 text-center">
        <p className="eyebrow">Runtime Error</p>
        <h1 className="display mt-3 text-3xl text-foreground">
          This page didn't load
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          An unexpected error interrupted rendering. You can retry the view or
          return to the home page.
        </p>
        {error.digest ? (
          <p className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/70">
            Digest: {error.digest}
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="pill px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.18em]"
            style={{
              background: "var(--accent)",
              color: "var(--accent-foreground)",
              borderColor: "transparent",
            }}
          >
            Try again
          </button>
          <Link
            href="/"
            className="pill px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] transition-colors hover:border-ring"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
