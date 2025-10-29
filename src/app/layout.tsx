import type { Metadata } from "next";
import {
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import localFont from "next/font/local";
import { CustomCursor } from "@/components/CustomCursor";
import { ProjectTransitionProvider } from "@/components/ProjectTransition";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SITE_DESCRIPTION, SITE_TITLE, siteUrl } from "@/config/siteConfig";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const clashDisplay = localFont({
  src: [
    { path: "../fonts/ClashDisplay-Regular.woff2", weight: "400" },
    { path: "../fonts/ClashDisplay-Medium.woff2", weight: "500" },
    { path: "../fonts/ClashDisplay-Semibold.woff2", weight: "600" },
    { path: "../fonts/ClashDisplay-Bold.woff2", weight: "700" },
  ],
  variable: "--font-clash-display",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const TITLE = SITE_TITLE;
export const DESCRIPTION = SITE_DESCRIPTION;

export async function generateMetadata(): Promise<Metadata> {
  const meta = hasFirebaseAdminCredentials()
    ? await siteConfigRepo.getMeta().catch(() => null)
    : null;
  const title = meta?.siteTitle?.trim() || TITLE;
  const description = meta?.description?.trim() || DESCRIPTION;

  return {
    metadataBase: new URL(siteUrl),
    alternates: { canonical: "/" },
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      url: siteUrl,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-mode="build"
      className={`${inter.variable} ${spaceGrotesk.variable} ${clashDisplay.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <ProjectTransitionProvider>
          <SmoothScroll />
          <CustomCursor />
          {children}
        </ProjectTransitionProvider>
      </body>
    </html>
  );
}
