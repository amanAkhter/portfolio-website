import { ImageResponse } from "next/og";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import { getProfessionalData } from "@/lib/content/getProfessionalData";
import { getProjectSlug } from "@/lib/projects";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProjectOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const professional = hasFirebaseAdminCredentials()
    ? await getProfessionalData().catch(() => null)
    : null;
  const project = professional?.projects.find(
    (p) => getProjectSlug(p.name) === slug,
  );

  const title = project?.name ?? slug.replace(/-/g, " ");
  const description =
    project?.description ?? "Production system architecture and case study.";
  const categories = project?.categories.join(" · ") || "Production System";
  const stack = (project?.stack ?? []).slice(0, 5);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#0c101b",
        backgroundImage:
          "radial-gradient(circle at 80% 18%, rgba(78, 154, 247, 0.28), transparent 55%)",
        padding: "68px 76px",
        color: "#f4f6fb",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <span
          style={{
            color: "#6ba7ff",
            fontSize: 18,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          {categories}
        </span>
        <span
          style={{
            color: "#8e9bb3",
            fontSize: 16,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          {"AMAN AKHTER // CASE STUDY"}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            fontSize: 68,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            color: "#a7b3c9",
            maxWidth: 960,
            lineHeight: 1.38,
          }}
        >
          {description.length > 155
            ? `${description.slice(0, 152)}...`
            : description}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          borderTop: "1px solid rgba(255,255,255,0.12)",
          paddingTop: 26,
        }}
      >
        {stack.map((tech) => (
          <div
            key={tech}
            style={{
              display: "flex",
              border: "1px solid rgba(107, 167, 255, 0.35)",
              backgroundColor: "rgba(107, 167, 255, 0.1)",
              color: "#d9e7ff",
              borderRadius: 999,
              padding: "8px 18px",
              fontSize: 16,
            }}
          >
            {tech}
          </div>
        ))}
      </div>
    </div>,
    { ...size },
  );
}
