import { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getPressReleases,
  resolvePressReleaseForPage,
  is1bwsPressRelease,
  urlFor,
} from "@/lib/sanity";
import EnPressArticleClient from "@/components/EnPressArticleClient";
import { BwsPressArticleView } from "@/components/BwsPressArticleView";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string; draft?: string; token?: string }>;
};

export const dynamic = "force-dynamic";

async function detectBwsHost(): Promise<boolean> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") || h.get("host") || "").toLowerCase();
  return /(^|\.)(onebigworldshow\.com|1bws\.com)(:|$)/i.test(host);
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview, draft, token } = await searchParams;
  const isDraftPreview = Boolean(preview || (draft && token));
  const isBwsHost = await detectBwsHost();
  const release = await resolvePressReleaseForPage(slug, "en", { preview, draft, token });
  if (!release) {
    return {
      title: isBwsHost
        ? "Press Release Not Found | One Big World Show (1BWS)"
        : "Press Release Not Found | Tyler Media",
    };
  }

  const is1bwsDoc = is1bwsPressRelease(release as any);
  if (isBwsHost && !is1bwsDoc) {
    return { title: "Press Release Not Found | One Big World Show (1BWS)" };
  }

  const baseHost = is1bwsDoc ? "https://www.onebigworldshow.com" : "https://www.tylerrasch.com";
  const brandLabel = is1bwsDoc ? "One Big World Show (1BWS) Press Room" : "Tyler Media Pressroom";
  const siteName = is1bwsDoc ? "One Big World Show (1BWS)" : "Tyler Media";
  const description = release.intro5W1H || release.subtitle || `${release.title} - Official Press Release from ${siteName}`;
  const canonicalUrl = `${baseHost}/en/press/${release.slug}`;
  const ogImage = release.ogImageSource
    ? urlFor(release.ogImageSource).width(1200).height(630).fit("crop").auto("format").url()
    : release.ogImageUrl ||
      (is1bwsDoc
        ? "https://www.onebigworldshow.com/1BWS-6/assets/logo-orbital-dark.png"
        : "https://www.tylerrasch.com/og-press-default.jpg");

  const alternatesLanguages: Record<string, string> | undefined = release.translatedSlug
    ? {
        "ko-KR": release.lang === "ko" ? canonicalUrl : `${baseHost}/ko/press/${release.translatedSlug}`,
        "en-US": release.lang === "en" ? canonicalUrl : `${baseHost}/en/press/${release.translatedSlug}`,
        "x-default": release.lang === "en" ? canonicalUrl : `${baseHost}/en/press/${release.translatedSlug}`,
      }
    : undefined;

  return {
    title: `${release.title} | ${brandLabel}`,
    description: description.slice(0, 160),
    robots: isDraftPreview || (release as any).status !== "published" ? { index: false, follow: false } : undefined,
    alternates: { canonical: canonicalUrl, languages: alternatesLanguages },
    openGraph: {
      type: "article",
      locale: "en_US",
      url: canonicalUrl,
      siteName,
      title: release.title,
      description: description.slice(0, 160),
      publishedTime: new Date(release.date).toISOString(),
      modifiedTime: release._updatedAt || new Date(release.date).toISOString(),
      authors: ["Tyler Rasch", is1bwsDoc ? "One Big World Show (1BWS)" : "Tyler Media Communications"],
      images: [{ url: ogImage, width: 1200, height: 630, alt: release.title }],
    },
    twitter: { card: "summary_large_image", title: release.title, description: description.slice(0, 160), images: [ogImage] },
  };
}

export default async function EnPressArticlePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { preview, draft, token } = await searchParams;
  const isDraftPreview = Boolean(preview || (draft && token));
  const isBwsHost = await detectBwsHost();

  const release = await resolvePressReleaseForPage(slug, "en", { preview, draft, token });
  if (!release) notFound();

  const is1bwsDoc = is1bwsPressRelease(release as any);

  // Strict domain separation:
  // - 1BWS press releases live strictly on onebigworldshow.com
  // - Tyler Media corporate press releases live strictly on tylerrasch.com
  if (isBwsHost && !is1bwsDoc) {
    notFound();
  }
  if (!isBwsHost && is1bwsDoc) {
    if (isDraftPreview || ((release as any).status && (release as any).status !== "published")) {
      notFound();
    }
    permanentRedirect(`https://www.onebigworldshow.com/en/press/${encodeURIComponent(release.slug)}`);
  }

  const allReleases = await getPressReleases({ site: isBwsHost ? "1bws" : "tylerrasch" });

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

  const baseHost = isBwsHost ? "https://www.onebigworldshow.com" : "https://www.tylerrasch.com";
  const ogImage = release.ogImageSource
    ? urlFor(release.ogImageSource).width(1200).height(630).fit("crop").auto("format").url()
    : release.ogImageUrl ||
      (isBwsHost
        ? "https://www.onebigworldshow.com/1BWS-6/assets/logo-orbital-dark.png"
        : "https://www.tylerrasch.com/og-press-default.jpg");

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
    mainEntityOfPage: { "@type": "WebPage", "@id": `${baseHost}/en/press/${release.slug}` },
    image: [ogImage],
    author: { "@type": "Person", name: "Tyler Rasch", url: baseHost },
    publisher: isBwsHost
      ? {
          "@type": "Organization",
          name: "One Big World Show (1BWS) · Tyler Media",
          url: "https://www.onebigworldshow.com",
          logo: { "@type": "ImageObject", url: "https://www.onebigworldshow.com/1BWS-6/assets/logo-orbital-dark.png" },
        }
      : {
          "@type": "Organization",
          name: "Tyler Media (KNMIR INC)",
          url: "https://www.tylerrasch.com",
          logo: { "@type": "ImageObject", url: "https://www.tylerrasch.com/logo.png" },
        },
  };

  if (isBwsHost) {
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <BwsPressArticleView
          release={release as any}
          relatedReleases={allReleases}
          lang="en"
          isPreview={isDraftPreview || Boolean((release as any).status && (release as any).status !== "published")}
        />
      </>
    );
  }

  return (
    <>
      {isDraftPreview && (
        <div className="fixed inset-x-0 top-[76px] z-40 border-b border-black/20 bg-[#FF7F24] px-4 py-2 text-center font-mono text-xs font-bold text-black shadow-lg">
          [INTERNAL PREVIEW · noindex] Draft press release not yet published to the public newsroom.
        </div>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <EnPressArticleClient allReleases={allReleases} release={release} />
    </>
  );
}
