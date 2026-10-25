"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { Reveal } from "@/components/Reveal";
import type { ContactFormValues } from "@/lib/validation/contactFormSchema";
import { contactFormSchema } from "@/lib/validation/contactFormSchema";

function Field({
  label,
  error,
  as = "input",
  ...props
}: {
  label: string;
  error?: string;
  as?: "input" | "textarea";
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const Comp = as;
  const id = useId();
  return (
    <label htmlFor={id} className="group/field relative block">
      <Comp
        id={id}
        placeholder=" "
        rows={as === "textarea" ? 4 : undefined}
        {...props}
        className={
          as === "textarea"
            ? "peer w-full resize-none rounded-lg border border-border/70 bg-background/45 px-4 pb-3 pt-6 text-sm text-foreground outline-none transition-colors duration-200 focus:border-accent/60 focus:bg-background/70"
            : "peer w-full rounded-lg border border-border/70 bg-background/45 px-4 pb-2.5 pt-6 text-sm text-foreground outline-none transition-colors duration-200 focus:border-accent/60 focus:bg-background/70"
        }
      />
      <span className="pointer-events-none absolute left-4 top-4 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-[0.65rem] peer-focus:top-2 peer-focus:text-[0.58rem] peer-focus:accent-text peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:text-[0.58rem]">
        {label}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-3 right-3 h-px origin-left scale-x-0 transition-transform duration-500 ease-out peer-focus:scale-x-100"
        style={{
          background: "linear-gradient(90deg, var(--accent), var(--glow))",
        }}
      />
      {error ? (
        <span className="mt-1.5 block text-xs text-destructive">{error}</span>
      ) : null}
    </label>
  );
}

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
  });

  async function onSubmit(values: ContactFormValues) {
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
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
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="panel glow-ring relative flex h-full min-h-[360px] flex-col items-center justify-center overflow-hidden p-9 text-center"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 0%, color-mix(in oklab, var(--accent) 20%, transparent), transparent 60%)",
          }}
        />
        <motion.svg
          viewBox="0 0 52 52"
          className="relative mx-auto h-14 w-14"
          initial="hidden"
          animate="visible"
          role="img"
          aria-labelledby="contact-sent-icon-title"
        >
          <title id="contact-sent-icon-title">Message sent</title>
          <motion.circle
            cx="26"
            cy="26"
            r="24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            variants={{
              hidden: { pathLength: 0, opacity: 0 },
              visible: { pathLength: 1, opacity: 1 },
            }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            d="M15 27 L23 35 L38 18"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={{
              hidden: { pathLength: 0 },
              visible: { pathLength: 1 },
            }}
            transition={{ duration: 0.45, delay: 0.5, ease: "easeOut" }}
          />
        </motion.svg>
        <p className="eyebrow relative mt-5">Message sent</p>
        <h3 className="display relative mt-2 text-2xl">
          Thanks — I'll be in touch.
        </h3>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="panel glow-ring relative flex h-full flex-col justify-between gap-6 overflow-hidden p-7 md:p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--glow) 55%, transparent), transparent 70%)",
        }}
      />

      <div className="relative space-y-5">
        <Reveal variant="up">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 pb-4">
            <div>
              <p className="eyebrow">Send a message</p>
              <h3 className="display mt-2 text-2xl md:text-3xl">
                Get in touch
              </h3>
            </div>
            <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted-foreground/70">
              {"DISPATCH // DIRECT"}
            </span>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          <Reveal variant="up" delay={0.05}>
            <Field
              label="Name"
              {...register("name")}
              error={errors.name?.message}
            />
          </Reveal>
          <Reveal variant="up" delay={0.1}>
            <Field
              label="Email"
              type="email"
              {...register("email")}
              error={errors.email?.message}
            />
          </Reveal>
        </div>

        <Reveal variant="up" delay={0.15}>
          <Field
            as="textarea"
            label="Message"
            {...register("message")}
            error={errors.message?.message}
          />
        </Reveal>

        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
          {...register("website")}
        />

        {error ? (
          <p className="relative text-sm text-destructive">{error}</p>
        ) : null}
      </div>

      <Reveal variant="up" delay={0.2}>
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-t border-border/50 pt-5">
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/70">
            Response within 24h
          </span>
          <button
            type="submit"
            disabled={isSubmitting}
            data-cursor="Send"
            className="pill group relative inline-flex w-fit items-center gap-2 overflow-hidden px-6 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] transition-all duration-300 hover:shadow-[0_0_24px_-6px_color-mix(in_oklab,var(--glow)_60%,transparent)] disabled:opacity-50"
            style={{
              background: "var(--accent)",
              color: "var(--accent-foreground)",
              borderColor: "transparent",
            }}
          >
            <span
              aria-hidden
              className="absolute inset-0 -translate-x-full bg-white/25 transition-transform duration-700 ease-out group-hover:translate-x-full"
              style={{ mixBlendMode: "overlay" }}
            />
            <span className="relative">
              {isSubmitting ? "Sending…" : "Send message"}
            </span>
            <ArrowUpRight
              className="relative size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </Reveal>
    </form>
  );
}
