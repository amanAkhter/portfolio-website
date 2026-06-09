import type { Metadata } from "next";
import { DashboardStats } from "@/components/admin/DashboardStats";
import { beyondCodeRepo } from "@/handlers/firebase/repo/beyondCodeRepo";
import { booksRepo } from "@/handlers/firebase/repo/booksRepo";
import { educationRepo } from "@/handlers/firebase/repo/educationRepo";
import { experienceRepo } from "@/handlers/firebase/repo/experienceRepo";
import { fictionalInfluencesRepo } from "@/handlers/firebase/repo/fictionalInfluencesRepo";
import { funFactsRepo } from "@/handlers/firebase/repo/funFactsRepo";
import { mindsetRepo } from "@/handlers/firebase/repo/mindsetRepo";
import { moviesRepo } from "@/handlers/firebase/repo/moviesRepo";
import { musicRepo } from "@/handlers/firebase/repo/musicRepo";
import { projectsRepo } from "@/handlers/firebase/repo/projectsRepo";
import { resumeRequestsRepo } from "@/handlers/firebase/repo/resumeRequestsRepo";
import { skillsRepo } from "@/handlers/firebase/repo/skillsRepo";
import { getAdminSession } from "@/handlers/firebase/services/adminAuthGuard";

export const metadata: Metadata = {
  title: "Admin — Aman Akhter",
};

function toStat(label: string, items: { published: boolean }[]) {
  return {
    label,
    total: items.length,
    published: items.filter((i) => i.published).length,
  };
}

export default async function AdminDashboardPage() {
  const [
    session,
    projects,
    experience,
    skills,
    education,
    books,
    movies,
    music,
    fictionalInfluences,
    beyondCode,
    mindset,
    funFacts,
    resumeRequests,
  ] = await Promise.all([
    getAdminSession(),
    projectsRepo.list(),
    experienceRepo.list(),
    skillsRepo.list(),
    educationRepo.list(),
    booksRepo.list(),
    moviesRepo.list(),
    musicRepo.list(),
    fictionalInfluencesRepo.list(),
    beyondCodeRepo.list(),
    mindsetRepo.list(),
    funFactsRepo.list(),
    resumeRequestsRepo.list(),
  ]);

  const stats = [
    toStat("Projects", projects),
    toStat("Experience", experience),
    toStat("Skills", skills),
    toStat("Education", education),
    toStat("Books", books),
    toStat("Movies", movies),
    toStat("Music", music),
    toStat("Fictional influences", fictionalInfluences),
    toStat("Beyond the code", beyondCode),
    toStat("Mindset", mindset),
    toStat("Fun facts", funFacts),
  ];

  return (
    <div>
      <h1 className="text-heading text-foreground">
        Welcome{session ? `, ${session.email}` : ""}
      </h1>
      <p className="mt-2 max-w-lg text-muted-foreground">
        Pick a section from the nav to edit content, toggle publishing, or
        reorder items.
      </p>
      <DashboardStats stats={stats} resumeRequests={resumeRequests.length} />
    </div>
  );
}
