import { Metadata } from "next";
import { notFound } from "next/navigation";
import { sanityClient } from "@/lib/sanity";
import { WeeklyDispatchView, type WeeklyDispatchDoc } from "@/components/WeeklyDispatchView";

export const revalidate = 60;

async function fetchDispatch(slug: string, previewToken?: string): Promise<WeeklyDispatchDoc | null> {
  if (previewToken) {
    return sanityClient.fetch<WeeklyDispatchDoc | null>(
      `*[_type == "weeklyDispatch" && lang == "en" && slug.current == $slug && reviewToken == $reviewToken && status != "cancelled" && !(_id in path("drafts.**"))][0]`,
      { slug, reviewToken: previewToken },
      { cache: "no-store" }
    );
  }
  return sanityClient.fetch<WeeklyDispatchDoc | null>(
    `*[_type == "weeklyDispatch" && lang == "en" && slug.current == $slug && status == "published" && !(_id in path("drafts.**"))][0]`,
    { slug },
    { next: { revalidate: 60, tags: ["dispatch"] } }
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const doc = await fetchDispatch(slug, preview);
  if (!doc) return { title: "1BWS Weekly Intelligence Dispatch" };
  return {
    title: `${doc.subject} | One Big World Show Dispatch`,
    description: doc.previewText || doc.timelyHook?.slice(0, 150),
    robots: preview || doc.status !== "published" ? { index: false, follow: false } : undefined,
    alternates: { canonical: `https://www.onebigworldshow.com/en/dispatch/${slug}` },
  };
}

export default async function EnDispatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const doc = await fetchDispatch(slug, preview);
  if (!doc) notFound();
  return <WeeklyDispatchView doc={doc} isPreview={Boolean(preview) || doc.status !== "published"} />;
}
