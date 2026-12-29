import type { ReactNode } from "react";
import { JetBrains_Mono, Newsreader } from "next/font/google";
import "./live.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-live-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-live-mono",
  display: "swap",
});

export default function LiveLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link
        rel="stylesheet"
        crossOrigin="anonymous"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
      />
      <div className={`bws-live-root ${newsreader.variable} ${jetbrainsMono.variable}`}>
        {children}
      </div>
    </>
  );
}
