import { siteUrl } from "@/config/siteConfig";
import { sectionsRepo } from "@/handlers/firebase/repo/sectionsRepo";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import { getPersonalData } from "@/lib/content/getPersonalData";
import { getProfessionalData } from "@/lib/content/getProfessionalData";
import { JourneyView } from "./JourneyView";

export default async function Page() {
  const hasCreds = hasFirebaseAdminCredentials();

  const [professional, personal, hero, resume, modeSwitch, sections] =
    await Promise.all([
      getProfessionalData(),
      getPersonalData(),
      hasCreds ? siteConfigRepo.getHero() : Promise.resolve(null),
      hasCreds ? siteConfigRepo.getResume() : Promise.resolve(null),
      hasCreds ? siteConfigRepo.getModeSwitch() : Promise.resolve(null),
      hasCreds ? sectionsRepo.list() : Promise.resolve([]),
    ]);

  const resumeIsPublic = resume?.isPublic ?? false;
  // gate server-side — never hand the real file URL to the client when the
  // résumé is private, even though ResumeSlot only renders it when public
  const resumeUrl = resumeIsPublic ? (resume?.fileUrl ?? "") : "";

  const modeLabels = {
    build: modeSwitch?.professionalLabel?.trim() || "Build",
    being: modeSwitch?.personalLabel?.trim() || "Being",
  };

  const sectionLabels = Object.fromEntries(
    sections.filter((s) => s.label?.trim()).map((s) => [s.key, s.label.trim()]),
  );

  const sameAs = [
    professional.contact.githubUrl,
    professional.contact.linkedinUrl,
    professional.contact.portfolioUrl,
  ].filter((u): u is string => Boolean(u?.startsWith("http")));

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: professional.profile.name || "Aman Akhter",
    jobTitle: professional.profile.headline || "Full Stack Software Engineer",
    description: professional.profile.shortIntro,
    url: siteUrl,
    sameAs,
    knowsAbout: [
      ...professional.skills.primary,
      ...professional.skills.secondary,
    ].slice(0, 18),
  };

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(personJsonLd)}</script>
      <JourneyView
        professional={professional}
        personal={personal}
        hero={hero}
        resumeIsPublic={resumeIsPublic}
        resumeUrl={resumeUrl}
        modeLabels={modeLabels}
        sectionLabels={sectionLabels}
      />
    </>
  );
}
