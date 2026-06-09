"use client";

import {
  BookOpen,
  Briefcase,
  Clapperboard,
  Contact,
  Drama,
  FileText,
  Fingerprint,
  FolderKanban,
  GalleryHorizontalEnd,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  type LucideIcon,
  Music2,
  Repeat,
  ScrollText,
  Sparkles,
  Sprout,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PublishSiteButton } from "@/components/admin/site/PublishSiteButton";
import { ADMIN_ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

const NAV_GROUPS: {
  label: string;
  items: { label: string; href: string; icon: LucideIcon }[];
}[] = [
  {
    label: "Site",
    items: [
      {
        label: "Sections",
        href: ADMIN_ROUTES.sections,
        icon: GalleryHorizontalEnd,
      },
      { label: "Hero", href: ADMIN_ROUTES.siteHero, icon: Sparkles },
      { label: "Meta", href: ADMIN_ROUTES.siteMeta, icon: Fingerprint },
      { label: "One-liners", href: ADMIN_ROUTES.siteOneLiners, icon: Repeat },
      { label: "Mode switch", href: ADMIN_ROUTES.siteModeSwitch, icon: Wand2 },
      { label: "Résumé", href: ADMIN_ROUTES.siteResume, icon: FileText },
      {
        label: "Résumé requests",
        href: ADMIN_ROUTES.resumeRequests,
        icon: Inbox,
      },
      { label: "Media", href: ADMIN_ROUTES.media, icon: ImageIcon },
      { label: "Sessions", href: ADMIN_ROUTES.sessions, icon: Fingerprint },
    ],
  },
  {
    label: "Professional",
    items: [
      {
        label: "Profile",
        href: ADMIN_ROUTES.professionalProfile,
        icon: Contact,
      },
      {
        label: "About",
        href: ADMIN_ROUTES.professionalAbout,
        icon: ScrollText,
      },
      { label: "Experience", href: ADMIN_ROUTES.experience, icon: Briefcase },
      { label: "Projects", href: ADMIN_ROUTES.projects, icon: FolderKanban },
      { label: "Skills", href: ADMIN_ROUTES.skills, icon: Sprout },
      { label: "Education", href: ADMIN_ROUTES.education, icon: GraduationCap },
      { label: "Contact", href: ADMIN_ROUTES.contactSettings, icon: Contact },
    ],
  },
  {
    label: "Personal",
    items: [
      { label: "Profile", href: ADMIN_ROUTES.personalProfile, icon: Contact },
      { label: "Mindset", href: ADMIN_ROUTES.mindset, icon: Sparkles },
      { label: "Fun facts", href: ADMIN_ROUTES.funFacts, icon: Sparkles },
      {
        label: "Fictional influences",
        href: ADMIN_ROUTES.fictionalInfluences,
        icon: Drama,
      },
      { label: "Beyond the code", href: ADMIN_ROUTES.beyondCode, icon: Sprout },
      { label: "Books", href: ADMIN_ROUTES.books, icon: BookOpen },
      { label: "Music", href: ADMIN_ROUTES.music, icon: Music2 },
      { label: "Movies", href: ADMIN_ROUTES.movies, icon: Clapperboard },
    ],
  },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-6">
      <PublishSiteButton />
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="eyebrow px-2">{group.label}</p>
          <ul className="mt-1 space-y-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors",
                      active
                        ? "glow-ring accent-text bg-surface-2"
                        : "text-muted-foreground hover:bg-surface hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active ? "accent-text" : "opacity-70",
                      )}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
