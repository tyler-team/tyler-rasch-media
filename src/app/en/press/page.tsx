import React from "react";
import { Metadata } from "next";
import { getPressReleases } from "../../../lib/sanity";
import EnPressPageClient from "./EnPressPageClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Press Room & Media Kit | Tyler Media",
  description:
    "Official announcements, corporate releases, downloadable press kit (EPK), and media inquiries for Tyler Media.",
  alternates: {
    canonical: "https://www.tylerrasch.com/en/press",
    languages: {
      "ko-KR": "https://www.tylerrasch.com/ko/press",
    },
  },
  openGraph: {
    title: "Press Room & Media Kit | Tyler Media",
    description:
      "Official announcements, corporate releases, downloadable press kit (EPK), and media inquiries for Tyler Media.",
    url: "https://www.tylerrasch.com/en/press",
    siteName: "Tyler Media",
    locale: "en_US",
    type: "website",
  },
};

export default async function EnPressPage() {
  const releases = await getPressReleases({ site: "tylerrasch" });
  return <EnPressPageClient initialReleases={releases} />;
}
