"use client";

import {
  ArrowRight,
  Check,
  Code2,
  Compass,
  Copy,
  FileText,
  Layers,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ProfessionalData } from "@/lib/content/types";
import { getProjectSlug } from "@/lib/projects";
import { otherMode, useModeStore } from "@/store/mode";

export const OPEN_COMMAND_PALETTE_EVENT = "portfolio:open-command-palette";

export function dispatchOpenCommandPalette() {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
}

const BUILD_SECTIONS = [
  { id: "about", label: "About — Engineer Profile" },
  { id: "experience", label: "Experience — Production History" },
  { id: "moves", label: "Moves — Engineering Principles" },
  { id: "strengths", label: "Capabilities — Core Strengths" },
  { id: "projects", label: "Projects — Production Systems" },
  { id: "skills", label: "Skills — Gravity Field" },
  { id: "graph", label: "Knowledge Graph — System Topology" },
  { id: "education", label: "Education — CS & Continuous Study" },
  { id: "contact", label: "Contact — Direct Dispatch" },
] as const;

const BEING_SECTIONS = [
  { id: "mindset", label: "Mindset — Mental Models" },
  { id: "influences", label: "Fictional Influences" },
  { id: "beyond-code", label: "Beyond Code" },
  { id: "music", label: "Music" },
  { id: "harry-potter", label: "Hogwarts — Dark Academia" },
  { id: "personality", label: "Personality — INTJ" },
] as const;

export function CommandPalette({
  professional,
  resumeIsPublic,
  resumeUrl,
  modeLabels = { build: "Build", being: "Being" },
}: {
  professional: ProfessionalData;
  resumeIsPublic: boolean;
  resumeUrl: string;
  modeLabels?: { build: string; being: string };
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const mode = useModeStore((s) => s.mode);
  const hydrateMode = useModeStore((s) => s.hydrateMode);
  const requestSwitch = useModeStore((s) => s.requestSwitch);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onCustomOpen = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
    };
  }, []);

  const navigateSection = (id: string, targetMode: "build" | "being") => {
    setOpen(false);
    if (mode !== targetMode) {
      hydrateMode(targetMode);
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 90);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const nextMode = otherMode(mode);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="overflow-hidden border border-border/80 bg-popover/95 p-0 backdrop-blur-2xl shadow-2xl sm:max-w-xl"
      >
        <DialogTitle className="sr-only">
          Engineering Command Palette
        </DialogTitle>
        <Command className="bg-transparent [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.62rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.2em] [&_[cmdk-group-heading]]:text-muted-foreground">
          <CommandInput placeholder="Search projects, stack (Kafka, Redis, Next.js), or jump…" />
          <CommandList className="max-h-[380px] p-1">
            <CommandEmpty className="py-8 font-mono text-xs text-muted-foreground">
              No matching systems or commands found.
            </CommandEmpty>

            <CommandGroup heading="Quick Actions">
              <CommandItem
                value={`switch mode ${modeLabels[nextMode]}`}
                onSelect={() => {
                  setOpen(false);
                  requestSwitch(nextMode, {
                    x: window.innerWidth / 2,
                    y: window.innerHeight / 2,
                  });
                }}
              >
                <Sparkles className="text-accent" />
                <span>Switch to {modeLabels[nextMode]} mode</span>
                <CommandShortcut>{modeLabels[nextMode]}</CommandShortcut>
              </CommandItem>

              {resumeIsPublic && resumeUrl ? (
                <CommandItem
                  value="download resume cv pdf"
                  onSelect={() => {
                    setOpen(false);
                    window.open(resumeUrl, "_blank", "noopener,noreferrer");
                  }}
                >
                  <FileText />
                  <span>Open public résumé (PDF)</span>
                  <CommandShortcut>PDF</CommandShortcut>
                </CommandItem>
              ) : null}

              <CommandItem
                value="all case studies catalog projects"
                onSelect={() => {
                  setOpen(false);
                  router.push("/projects");
                }}
              >
                <Layers />
                <span>Browse all production case studies</span>
                <CommandShortcut>/projects</CommandShortcut>
              </CommandItem>

              {professional.contact.email ? (
                <CommandItem
                  value={`copy email ${professional.contact.email}`}
                  onSelect={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        professional.contact.email ?? "",
                      );
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 1600);
                    } catch {
                      // ignore clipboard permission errors
                    }
                  }}
                >
                  {copied ? <Check className="text-emerald-400" /> : <Copy />}
                  <span>
                    {copied
                      ? "Copied email to clipboard"
                      : `Copy email (${professional.contact.email})`}
                  </span>
                </CommandItem>
              ) : null}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Production Systems">
              {professional.projects.map((p) => {
                const slug = getProjectSlug(p.name);
                return (
                  <CommandItem
                    key={p.name}
                    value={`${p.name} ${p.categories.join(" ")} ${p.stack.join(" ")}`}
                    onSelect={() => {
                      setOpen(false);
                      router.push(`/projects/${slug}`);
                    }}
                  >
                    <Code2 className="text-accent" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">{p.name}</span>
                      <span className="truncate font-mono text-[0.62rem] text-muted-foreground">
                        {p.stack.slice(0, 5).join(" · ")}
                      </span>
                    </div>
                    <ArrowRight className="opacity-50" />
                  </CommandItem>
                );
              })}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={`${modeLabels.build} Sections`}>
              {BUILD_SECTIONS.map((s) => (
                <CommandItem
                  key={s.id}
                  value={`build ${s.label} ${s.id}`}
                  onSelect={() => navigateSection(s.id, "build")}
                >
                  <Compass />
                  <span>{s.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={`${modeLabels.being} Sections`}>
              {BEING_SECTIONS.map((s) => (
                <CommandItem
                  key={s.id}
                  value={`being ${s.label} ${s.id}`}
                  onSelect={() => navigateSection(s.id, "being")}
                >
                  <Compass />
                  <span>{s.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
