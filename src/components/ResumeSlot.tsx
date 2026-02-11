"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

/** One nav slot, two states — so the chrome never jumps between modes. */
export function ResumeSlot({
  resumeIsPublic,
  resumeUrl,
}: {
  resumeIsPublic: boolean;
  resumeUrl: string;
}) {
  const [downloading, setDownloading] = useState(false);
  const [open, setOpen] = useState(false);

  if (resumeIsPublic) {
    return (
      <button
        type="button"
        data-cursor="Download"
        onClick={() => {
          setDownloading(true);
          window.setTimeout(() => setDownloading(false), 1400);
          if (resumeUrl) window.open(resumeUrl, "_blank");
        }}
        className="pill relative overflow-hidden font-mono text-[0.68rem] uppercase tracking-[0.18em]"
      >
        <span className={downloading ? "opacity-40" : ""}>
          {downloading ? "Preparing…" : "Download résumé"}
        </span>
        {downloading ? (
          <motion.span
            className="absolute bottom-0 left-0 h-[2px]"
            style={{ background: "var(--accent)" }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
          />
        ) : null}
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        data-cursor="Request"
        onClick={() => setOpen(true)}
        className="pill font-mono text-[0.68rem] uppercase tracking-[0.18em]"
      >
        Request résumé
      </button>
      <AnimatePresence>
        {open ? <RequestModal onClose={() => setOpen(false)} /> : null}
      </AnimatePresence>
    </>
  );
}

function RequestModal({ onClose }: { onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const body = {
      name: form.get("name"),
      email: form.get("email"),
      reason: form.get("reason"),
      website: form.get("website") || undefined,
    };

    try {
      const res = await fetch("/api/resume/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong. Try again.");
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[92] flex items-center justify-center px-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: decorative modal backdrop, Cancel/Close buttons cover keyboard dismissal */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: decorative modal backdrop, Cancel/Close buttons cover keyboard dismissal */}
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-md"
        onClick={onClose}
      />
      <motion.div
        className="panel glow-ring relative w-full max-w-md p-7"
        initial={{ y: 26, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, opacity: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
      >
        {sent ? (
          <div className="py-6 text-center">
            <p className="eyebrow">Request received</p>
            <h3 className="display mt-3 text-3xl">
              Thanks — I'll be in touch.
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="pill mt-6 font-mono text-[0.7rem] uppercase"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="eyebrow">Private document</p>
              <h3 className="display mt-2 text-3xl">Request the résumé</h3>
            </div>
            <Field label="Name" name="name" />
            <Field label="Email" name="email" type="email" />
            <label className="block">
              <span className="eyebrow">Reason</span>
              <textarea
                required
                rows={3}
                name="reason"
                className="mt-2 w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus:border-ring"
              />
            </label>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            {error ? <p className="text-destructive text-sm">{error}</p> : null}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="pill flex-1 justify-center font-mono text-[0.7rem] uppercase tracking-[0.18em] disabled:opacity-50"
                style={{
                  background: "var(--accent)",
                  color: "var(--accent-foreground)",
                  borderColor: "transparent",
                }}
              >
                {submitting ? "Sending…" : "Send request"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="pill font-mono text-[0.7rem] uppercase tracking-[0.18em]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

function Field({
  label,
  name,
  type = "text",
}: {
  label: string;
  name: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <input
        required
        name={name}
        type={type}
        className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus:border-ring"
      />
    </label>
  );
}
