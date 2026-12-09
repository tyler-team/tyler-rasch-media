import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPressReleases,
  getPressReleaseBySlug,
  getPressReleaseForPreview,
  urlFor,
} from "@/lib/sanity";
import EnPressArticleClient from "@/components/EnPressArticleClient";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};
export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const releases = await getPressReleases();
  return releases.filter((r) => r.lang === "en").map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const release = preview
    ? await getPressReleaseForPreview(slug, "en", preview)
    : await getPressReleaseBySlug(slug, "en");
  if (!release) return { title: "Press Release Not Found | Tyler Media" };

  const description = release.intro5W1H || release.subtitle || `${release.title} - Official Press Release from Tyler Media`;
  const canonicalUrl = `https://www.tylerrasch.com/en/press/${release.slug}`;
  const ogImage = release.ogImageSource
    ? urlFor(release.ogImageSource).width(1200).height(630).fit("crop").auto("format").url()
    : release.ogImageUrl || "https://www.tylerrasch.com/og-press-default.jpg";

  const alternatesLanguages: Record<string, string> | undefined = release.translatedSlug
    ? {
        "ko-KR": release.lang === "ko" ? canonicalUrl : `https://www.tylerrasch.com/ko/press/${release.translatedSlug}`,
        "en-US": release.lang === "en" ? canonicalUrl : `https://www.tylerrasch.com/en/press/${release.translatedSlug}`,
        "x-default": release.lang === "en" ? canonicalUrl : `https://www.tylerrasch.com/en/press/${release.translatedSlug}`,
      }
    : undefined;

  return {
    title: `${release.title} | Tyler Media Pressroom`,
    description: description.slice(0, 160),
    robots: preview ? { index: false, follow: false } : undefined,
    alternates: { canonical: canonicalUrl, languages: alternatesLanguages },
    openGraph: {
      type: "article",
      locale: "en_US",
      url: canonicalUrl,
      siteName: "Tyler Media",
      title: release.title,
      description: description.slice(0, 160),
      publishedTime: new Date(release.date).toISOString(),
      modifiedTime: release._updatedAt || new Date(release.date).toISOString(),
      authors: ["Tyler Rasch", "Tyler Media Communications"],
      images: [{ url: ogImage, width: 1200, height: 630, alt: release.title }],
    },
    twitter: { card: "summary_large_image", title: release.title, description: description.slice(0, 160), images: [ogImage] },
  };
}

export default async function EnPressArticlePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const [allReleases, release] = await Promise.all([
    getPressReleases(),
    preview ? getPressReleaseForPreview(slug, "en", preview) : getPressReleaseBySlug(slug, "en"),
  ]);
  if (!release) notFound();

  const highlightsText =
    release.highlights && release.highlights.length > 0
      ? release.highlights.map((h) => `• ${h}`).join("\n") + "\n\n"
      : "";

  const plainTextBody =
    highlightsText +
    (Array.isArray(release.body)
      ? release.body
          .map((b: any) => (typeof b === "string" ? b : b._type === "textBlock" ? b.text : ""))
          .filter(Boolean)
          .join("\n\n")
      : "");

  const ogImage = release.ogImageSource
    ? urlFor(release.ogImageSource).width(1200).height(630).fit("crop").auto("format").url()
    : release.ogImageUrl || "https://www.tylerrasch.com/og-press-default.jpg";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: release.title,
    alternativeHeadline: release.subtitle || undefined,
    description: release.intro5W1H || release.subtitle || release.title,
    articleBody: plainTextBody,
    datePublished: new Date(release.date).toISOString(),
    dateModified: release._updatedAt || new Date(release.date).toISOString(),
    inLanguage: "en-US",
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://www.tylerrasch.com/en/press/${release.slug}` },
    image: [ogImage],
    author: { "@type": "Person", name: "Tyler Rasch", url: "https://www.tylerrasch.com" },
    publisher: { "@type": "Organization", name: "Tyler Media (KNMIR INC)", url: "https://www.tylerrasch.com", logo: { "@type": "ImageObject", url: "https://www.tylerrasch.com/logo.png" } },
  };

  return (
    <>
      {preview && (
        <div className="fixed inset-x-0 top-[76px] z-40 border-b border-black/20 bg-[#FF7F24] px-4 py-2 text-center font-mono text-xs font-bold text-black shadow-lg">
          [INTERNAL PREVIEW · noindex] Draft press release not yet published to the public newsroom. Approve & publish from Ops Dashboard or Notion Content Review Hub.
        </div>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <EnPressArticleClient allReleases={allReleases} release={release} />
    </>
  );
}
