import type { Metadata } from "next";
import { WelcomeProfileClient } from "@/components/WelcomeProfileClient";

export const metadata: Metadata = {
  title: "구독 완료 & 맞춤 설정 | 원빅월드쇼 (1BWS)",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ pt?: string; lang?: string }>;
}) {
  const sp = await searchParams;
  const pt = String(sp?.pt || "").trim();
  const lang: "ko" | "en" = sp?.lang === "en" ? "en" : "ko";
  return <WelcomeProfileClient pt={pt} lang={lang} />;
}
