import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/config/siteConfig";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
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
          "radial-gradient(circle at 82% 18%, rgba(78, 154, 247, 0.24), transparent 52%), radial-gradient(circle at 18% 85%, rgba(168, 85, 247, 0.16), transparent 48%)",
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            color: "#6ba7ff",
            fontSize: 20,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          <span>{SITE_TITLE}</span>
        </div>
        <div
          style={{
            display: "flex",
            border: "1px solid rgba(255,255,255,0.16)",
            borderRadius: 999,
            padding: "8px 18px",
            fontSize: 16,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#b7c3d9",
          }}
        >
          {"PORTFOLIO // ARCHITECTURE"}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            display: "flex",
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.02,
            letterSpacing: -2,
          }}
        >
          Aman Akhter
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 30,
            color: "#a7b3c9",
            maxWidth: 960,
            lineHeight: 1.35,
          }}
        >
          {SITE_DESCRIPTION}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid rgba(255,255,255,0.12)",
          paddingTop: 26,
          fontSize: 18,
          letterSpacing: 2,
          color: "#8e9bb3",
        }}
      >
        <span>FULL STACK · DISTRIBUTED SYSTEMS · CLOUD &amp; AI</span>
        <span style={{ color: "#6ba7ff" }}>amanakhter.dev</span>
      </div>
    </div>,
    { ...size },
  );
}
