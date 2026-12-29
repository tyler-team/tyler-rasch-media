import { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getPressReleases, getBlogPosts, sanityClient } from "@/lib/sanity";

export const dynamic = "force-dynamic";

type PublishedDossierRow = {
  dossierNo?: string;
  lang?: "ko" | "en";
  date?: string;
  _updatedAt?: string;
};

async function getPublishedDossiers(): Promise<PublishedDossierRow[]> {
  try {
    return await sanityClient.fetch<PublishedDossierRow[]>(
      `*[_type == "dossier" && status == "published" && !(_id in path("drafts.**"))] | order(coalesce(date, _createdAt) desc) { dossierNo, lang, date, _updatedAt }`,
      {},
      { next: { revalidate: 300, tags: ["dossier"] } }
    );
  } catch {
    return [];
  }
}

type PublishedDispatchRow = {
  slug?: { current?: string };
  lang?: "ko" | "en";
  publishedAt?: string;
  _updatedAt?: string;
};

async function getPublishedDispatches(): Promise<PublishedDispatchRow[]> {
  try {
    return await sanityClient.fetch<PublishedDispatchRow[]>(
      `*[_type == "weeklyDispatch" && status == "published" && !(_id in path("drafts.**"))] | order(coalesce(publishedAt, _createdAt) desc) { slug, lang, publishedAt, _updatedAt }`,
      {},
      { next: { revalidate: 300, tags: ["dispatch"] } }
    );
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hdrs = await headers();
  const host = (hdrs.get("x-forwarded-host") || hdrs.get("host") || "").toLowerCase();
  const isBwsHost = host.includes("onebigworldshow");

  if (isBwsHost) {
    const bwsUrl = "https://www.onebigworldshow.com";
    const [bwsReleases, dossiers, dispatches] = await Promise.all([
      getPressReleases({ site: "1bws" }),
      getPublishedDossiers(),
      getPublishedDispatches(),
    ]);

    const staticBws: MetadataRoute.Sitemap = [
      { url: `${bwsUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
      { url: `${bwsUrl}/live`, lastModified: new Date(), changeFrequency: "daily", priority: 0.95 },
      { url: `${bwsUrl}/ko/press`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
      { url: `${bwsUrl}/en/press`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    ];

    const pressRoutes: MetadataRoute.Sitemap = bwsReleases.map((release) => {
      const langPrefix = release.lang === "en" ? "en" : "ko";
      const lastMod = release._updatedAt ? new Date(release._updatedAt) : new Date(release.date);
      return {
        url: `${bwsUrl}/${langPrefix}/press/${release.slug}`,
        lastModified: lastMod,
        changeFrequency: "monthly",
        priority: 0.85,
      };
    });

    const dossierRoutes: MetadataRoute.Sitemap = dossiers
      .filter((d) => Boolean(d.dossierNo))
      .map((d) => ({
        url: `${bwsUrl}/?dossier=${encodeURIComponent(String(d.dossierNo))}&lang=${d.lang === "en" ? "en" : "ko"}`,
        lastModified: d._updatedAt ? new Date(d._updatedAt) : new Date(d.date || Date.now()),
        changeFrequency: "monthly" as const,
        priority: 0.9,
      }));

    const dispatchRoutes: MetadataRoute.Sitemap = dispatches
      .filter((d) => Boolean(d.slug?.current))
      .map((d) => ({
        url: `${bwsUrl}/${d.lang === "en" ? "en" : "ko"}/dispatch/${d.slug!.current}`,
        lastModified: d._updatedAt ? new Date(d._updatedAt) : new Date(d.publishedAt || Date.now()),
        changeFrequency: "monthly" as const,
        priority: 0.85,
      }));

    return [...staticBws, ...dossierRoutes, ...dispatchRoutes, ...pressRoutes];
  }

  const baseUrl = "https://www.tylerrasch.com";
  const [trReleases, blogPosts] = await Promise.all([
    getPressReleases({ site: "tylerrasch" }),
    getBlogPosts(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/en`, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/ko/press`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/en/press`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/en/media-kit`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/press`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/careers`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/policy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
  ];

  const pressRoutes: MetadataRoute.Sitemap = trReleases.map((release) => {
    const langPrefix = release.lang === "en" ? "en" : "ko";
    const lastMod = release._updatedAt ? new Date(release._updatedAt) : new Date(release.date);
    return {
      url: `${baseUrl}/${langPrefix}/press/${release.slug}`,
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    };
  });

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post._updatedAt ? new Date(post._updatedAt) : new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...pressRoutes, ...blogRoutes];
}
