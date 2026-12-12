import type { Metadata } from "next";
import Image from "next/image";
import { Geist, JetBrains_Mono, Pixelify_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const pixelifySans = Pixelify_Sans({
  variable: "--font-pixelify-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.studioName} — Open-Source Minecraft Plugin Studio`,
    template: `%s | ${siteConfig.studioName}`,
  },
  description: siteConfig.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${jetbrainsMono.variable} ${pixelifySans.variable} dark h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="relative z-0 min-h-full bg-transparent text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200"
      >
        {/* Global Full-Bleed Voxel Night Backdrop + Atmospheric Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-50 overflow-hidden select-none"
        >
          <Image
            src="/images/background.jpg"
            alt="Voxel night backdrop"
            fill
            preload
            quality={90}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06080D]/80 via-[#090C14]/45 to-[#05070B]/90" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(5,7,11,0.78)_100%)]" />
        </div>

        {children}
      </body>
    </html>
  );
}
