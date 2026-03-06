"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
            ? "peer w-full resize-none border-0 border-b border-input bg-transparent pb-2 pt-5 text-sm outline-none transition-colors focus:border-ring"
            : "peer w-full border-0 border-b border-input bg-transparent pb-2 pt-5 text-sm outline-none transition-colors focus:border-ring"
        }
      />
      <span className="pointer-events-none absolute left-0 top-5 font-mono text-[0.68rem] uppercase tracking-[0.28em] text-muted-foreground transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-[0.68rem] peer-focus:top-0 peer-focus:text-[0.6rem] peer-focus:accent-text peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-[0.6rem]">
        {label}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 ease-out peer-focus:scale-x-100"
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
        className="panel glow-ring relative overflow-hidden p-9 text-center"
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
      className="panel glow-ring relative space-y-6 overflow-hidden p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--glow) 55%, transparent), transparent 70%)",
        }}
      />

      <Reveal variant="up">
        <div className="relative">
          <p className="eyebrow">Send a message</p>
          <h3 className="display mt-2 text-3xl">Get in touch</h3>
        </div>
      </Reveal>

      <div className="relative grid gap-6 sm:grid-cols-2">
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

      {error ? (
        <p className="relative text-sm text-destructive">{error}</p>
      ) : null}

      <Reveal variant="up" delay={0.2}>
        <button
          type="submit"
          disabled={isSubmitting}
          data-cursor="Send"
          className="pill group relative w-full justify-center overflow-hidden font-mono text-[0.7rem] uppercase tracking-[0.18em] disabled:opacity-50"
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
        </button>
      </Reveal>
    </form>
  );
}
