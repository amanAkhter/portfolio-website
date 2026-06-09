"use client";

import { useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";

type StringListTextareaProps = {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
};

// one array item per line — the simplest honest UI for editing string[]
// fields (responsibilities, stack, categories, details) without a full
// tag-chip widget. Keeps its own raw text so an in-progress newline isn't
// immediately stripped by the parsed value round-tripping back in.
export function StringListTextarea({
  id,
  value,
  onChange,
  placeholder,
}: StringListTextareaProps) {
  const [raw, setRaw] = useState(value.join("\n"));

  // biome-ignore lint/correctness/useExhaustiveDependencies: only resync from outside when the parsed value actually differs from what typing here would produce
  useEffect(() => {
    const parsed = raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (parsed.join("\n") !== value.join("\n")) {
      setRaw(value.join("\n"));
    }
  }, [value.join("\n")]);

  function handleChange(next: string) {
    setRaw(next);
    onChange(
      next
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    );
  }

  return (
    <Textarea
      id={id}
      rows={4}
      value={raw}
      onChange={(e) => handleChange(e.target.value)}
      placeholder={placeholder ?? "One per line"}
    />
  );
}
