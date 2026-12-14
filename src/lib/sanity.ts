import { createClient } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import { pressReleases as staticPressReleases, PressRelease } from "@/data/pressData";
import { blogPosts as staticBlogPosts, BlogPost } from "@/data/blogData";

export { type PressRelease } from "@/data/pressData";
export { type BlogPost } from "@/data/blogData";

export const sanityClient = createClient({
  projectId: "ix8f0bbf",
  dataset: "production",
  apiVersion: "2026-06-07",
  useCdn: typeof window !== "undefined",
  perspective: "published",
});

const builder = createImageUrlBuilder(sanityClient);
export const urlFor = (source: any) => builder.image(source);

export type SanityContentBlock =
  | string
  | {
      _type: "textBlock";
      text: string;
    }
  | {
      _type: "image";
      asset: { _ref: string; _type: string };
      caption?: string;
      alt?: string;
    }
  | {
      _type: "videoEmbed";
      url: string;
      caption?: string;
    };

export function isEnglishPressRelease(pr: PressRelease): boolean {
  if (pr.lang === "en") return true;
  if (pr.slug && pr.slug.endsWith("-en")) return true;
  // Auto-fallback if an English-only ASCII title was accidentally left as lang: "ko"
  const title = pr.title || "";
  const hasHangul = /[가-힣]/.test(title);
  if (!hasHangul && /[a-zA-Z]{4,}/.test(title) && title.trim().length > 10) {
    return true;
  }
  return false;
}

export function isKoreanPressRelease(pr: PressRelease): boolean {
  return !isEnglishPressRelease(pr);
}

export function is1bwsPressRelease(pr: Partial<PressRelease> & { _id?: string; id?: string; site?: string; episodeCode?: string }): boolean {
  if (pr.site === "1bws") return true;
  if (pr.site === "tylerrasch") return false;
  const id = String(pr._id || pr.id || "").replace(/^drafts\./i, "").toLowerCase();
  const slug = String(pr.slug || "").toLowerCase();
  if (pr.episodeCode) return true;
  if (pr.category === "episode") return true;
  if (slug.startsWith("1bws-")) return true;
  if (id.startsWith("pr-1bws-") || id.startsWith("press-1bws-") || id.startsWith("press-ep")) return true;
  return false;
}

function isHiddenSmePressRelease(pr: PressRelease): boolean {
  return pr.category === "sme" || (pr.slug || "").toLowerCase().includes("sme-program");
}

function isHiddenSmeBlogPost(post: BlogPost): boolean {
  return (post.slug || "").toLowerCase().includes("sme-program");
}

const PRESS_RELEASE_GROQ = `
  *[_type == "pressRelease" && defined(slug.current) && !(_id in path("drafts.**")) && (!defined(status) || status == "published")] | order(coalesce(date, _createdAt) desc) {
    _id,
    _createdAt,
    _updatedAt,
    "slug": slug.current,
    "date": coalesce(date, string::split(_createdAt, "T")[0]),
    lang,
    site,
    status,
    episodeCode,
    category,
    title,
    subtitle,
    highlights,
    byline,
    intro5W1H,
    heroImage,
    "heroImageUrl": heroImage.asset->url,
    youtubeUrl,
    youtubeCaption,
    body,
    boilerplate,
    "translatedSlug": coalesce(
      translationRef->slug.current,
      *[_type == "pressRelease" && !(_id in path("drafts.**")) && (translationRef._ref == ^._id || translationRef._ref == "drafts." + ^._id)][0].slug.current
    ),
    "translationSlug": coalesce(
      translationRef->slug.current,
      *[_type == "pressRelease" && !(_id in path("drafts.**")) && (translationRef._ref == ^._id || translationRef._ref == "drafts." + ^._id)][0].slug.current
    ),
    "translatedLang": coalesce(
      translationRef->lang,
      *[_type == "pressRelease" && !(_id in path("drafts.**")) && (translationRef._ref == ^._id || translationRef._ref == "drafts." + ^._id)][0].lang
    ),
    "ogImageSource": coalesce(heroImage, body[_type == "image"][0]),
    "ogImageUrl": coalesce(heroImage.asset->url, body[_type == "image"][0].asset->url)
  }
`;

const BLOG_POST_GROQ = `
  *[_type == "blogPost" && defined(slug.current) && !(_id in path("drafts.**"))] | order(date desc) {
    _id,
    _updatedAt,
    "slug": slug.current,
    date,
    author,
    category,
    "title": blogTitle,
    excerpt,
    body,
    "ogImageSource": coalesce(body.KR[_type == "image"][0], body.EN[_type == "image"][0]),
    "ogImageUrl": coalesce(body.KR[_type == "image"][0].asset->url, body.EN[_type == "image"][0].asset->url)
  }
`;

// In-memory client-side deduplication cache (60s TTL) to prevent redundant browser API calls
let clientPressCache: { data: PressRelease[]; expiresAt: number } | null = null;
let clientPressInFlight: Promise<PressRelease[]> | null = null;
let clientBlogCache: { data: BlogPost[]; expiresAt: number } | null = null;
let clientBlogInFlight: Promise<BlogPost[]> | null = null;
const CLIENT_CACHE_TTL_MS = 60_000;

export async function getPressReleases(opts?: { site?: "1bws" | "tylerrasch" }): Promise<PressRelease[]> {
  const applySiteFilter = (list: PressRelease[]): PressRelease[] => {
    if (!opts?.site) return list;
    return opts.site === "1bws"
      ? list.filter((pr) => is1bwsPressRelease(pr as any))
      : list.filter((pr) => !is1bwsPressRelease(pr as any));
  };

  if (typeof window !== "undefined") {
    if (clientPressCache && Date.now() < clientPressCache.expiresAt) {
      return applySiteFilter(clientPressCache.data);
    }
    if (clientPressInFlight) {
      return clientPressInFlight.then(applySiteFilter);
    }
  }

  const fetchPromise = (async () => {
    try {
      const cmsReleases = await sanityClient.fetch<PressRelease[]>(
        PRESS_RELEASE_GROQ,
        {},
        {
          next: {
            revalidate: 60,
            tags: ["press"],
          },
        }
      );

      if (!cmsReleases || cmsReleases.length === 0) {
        return staticPressReleases.filter((pr) => !isHiddenSmePressRelease(pr));
      }

      const normalizedCms = cmsReleases
        .map((r) => ({
          ...r,
          lang: (isEnglishPressRelease(r) ? "en" : "ko") as "ko" | "en",
        }))
        .filter((pr) => !isHiddenSmePressRelease(pr));

      const cmsSlugs = new Set(normalizedCms.map((r) => `${r.lang}:${r.slug}`));
      const mergedStatic = staticPressReleases.filter(
        (sr) => !isHiddenSmePressRelease(sr) && !cmsSlugs.has(`${sr.lang}:${sr.slug}`)
      );

      const result = [...normalizedCms, ...mergedStatic].sort((a, b) => {
        const timeA = new Date(a.date || a._createdAt || 0).getTime() || 0;
        const timeB = new Date(b.date || b._createdAt || 0).getTime() || 0;
        return timeB - timeA;
      });
      if (typeof window !== "undefined") {
        clientPressCache = { data: result, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS };
      }
      return result;
    } catch (error) {
      console.error("[Sanity Fetch Error] Falling back to staticPressReleases:", error);
      return staticPressReleases.filter((pr) => !isHiddenSmePressRelease(pr));
    } finally {
      if (typeof window !== "undefined") {
        clientPressInFlight = null;
      }
    }
  })();

  if (typeof window !== "undefined") {
    clientPressInFlight = fetchPromise;
  }
  return fetchPromise.then(applySiteFilter);
}

const LEGACY_PRESS_SLUG_MAP: Record<string, string> = {
  "press-release-261103": "1bws-sammy-rashad-middle-east-capital-exodus-261026",
  "why-the-uae-injected-35-billion-dollars-into-egyptian-land":
    "1bws-sammy-rashad-middle-east-capital-exodus-261026-en",
};

export async function getPressReleaseBySlug(
  slug: string,
  lang: "ko" | "en"
): Promise<PressRelease | null> {
  const resolvedSlug = LEGACY_PRESS_SLUG_MAP[slug] || slug;
  const allReleases = await getPressReleases();
  return (
    allReleases.find((r) => r.slug === resolvedSlug && r.lang === lang) ||
    allReleases.find((r) => r.slug === resolvedSlug) ||
    null
  );
}

export async function getPressReleaseForPreview(
  slug: string,
  lang: "ko" | "en",
  previewToken: string
): Promise<(PressRelease & { status?: string; episodeCode?: string }) | null> {
  const cleanToken = String(previewToken || "").trim();
  if (!cleanToken) return null;
  try {
    const doc = await sanityClient.fetch<any>(
      `*[_type == "pressRelease" && (slug.current == $slug || _id == $slug) && reviewToken == $previewToken && status != "cancelled" && !(_id in path("drafts.**"))][0] {
        _id,
        _createdAt,
        _updatedAt,
        "slug": slug.current,
        "date": coalesce(date, string::split(_createdAt, "T")[0]),
        lang,
        site,
        status,
        episodeCode,
        category,
        title,
        subtitle,
        highlights,
        byline,
        intro5W1H,
        heroImage,
        "heroImageUrl": heroImage.asset->url,
        youtubeUrl,
        youtubeCaption,
        body,
        boilerplate,
        "ogImageSource": coalesce(heroImage, body[_type == "image"][0]),
        "ogImageUrl": coalesce(heroImage.asset->url, body[_type == "image"][0].asset->url)
      }`,
      { slug, previewToken: cleanToken },
      { cache: "no-store" }
    );
    if (!doc) return null;
    return {
      ...doc,
      lang: (doc.lang === "en" ? "en" : lang) as "ko" | "en",
    };
  } catch {
    return null;
  }
}

export async function getPressReleaseForDraftToken(
  draftId: string,
  token: string,
  lang: "ko" | "en"
): Promise<(PressRelease & { status?: string; episodeCode?: string; heroImageUrl?: string; translatedHref?: string }) | null> {
  const cleanDraft = String(draftId || "").trim();
  const cleanToken = String(token || "").trim();
  if (!cleanDraft || !cleanToken) return null;
  try {
    const previewUrl = `https://n8n.tylerrasch.com/webhook/1bws-pr-preview?draftId=${encodeURIComponent(cleanDraft)}&token=${encodeURIComponent(cleanToken)}`;
    const res = await fetch(previewUrl, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    const doc = data?.doc;
    if (!data?.ok || !doc || doc.status === "cancelled") return null;

    const rawId = String(doc._id || cleanDraft).replace(/^drafts\./, "");
    const resolvedSlug =
      typeof doc.slug === "string"
        ? doc.slug
        : doc.slug?.current || rawId;
    const isEn =
      doc.lang === "en" ||
      resolvedSlug.endsWith("-en") ||
      rawId.endsWith("-en");
    const resolvedLang: "ko" | "en" = isEn ? "en" : lang;
    const date = String(doc.date || doc._createdAt || "").slice(0, 10);

    const hasEnSuffix = cleanDraft.endsWith("-en");
    const companionDraftId = hasEnSuffix ? cleanDraft.slice(0, -3) : `${cleanDraft}-en`;
    const companionIdSlug = companionDraftId.replace(/^drafts\./, "");
    const companionLang = resolvedLang === "ko" ? "en" : "ko";
    const translatedHref = `/${companionLang}/press/${encodeURIComponent(companionIdSlug)}?draft=${encodeURIComponent(companionDraftId)}&token=${encodeURIComponent(cleanToken)}`;

    return {
      ...doc,
      slug: resolvedSlug,
      date,
      lang: resolvedLang,
      ogImageSource: doc.ogImageSource || doc.heroImage,
      translatedHref,
    };
  } catch {
    return null;
  }
}

export async function resolvePressReleaseForPage(
  slug: string,
  lang: "ko" | "en",
  params?: { preview?: string; draft?: string; token?: string }
): Promise<(PressRelease & { status?: string; episodeCode?: string; heroImageUrl?: string; translatedHref?: string }) | null> {
  const preview = params?.preview?.trim();
  const draft = params?.draft?.trim();
  const token = params?.token?.trim();

  if (draft || token) {
    return draft && token ? getPressReleaseForDraftToken(draft, token, lang) : null;
  }
  if (preview) {
    return getPressReleaseForPreview(slug, lang, preview);
  }
  return getPressReleaseBySlug(slug, lang);
}

// Fetch all blog posts with draft filtering, deduplication, and fallback
export async function getBlogPosts(): Promise<BlogPost[]> {
  if (typeof window !== "undefined") {
    if (clientBlogCache && Date.now() < clientBlogCache.expiresAt) {
      return clientBlogCache.data;
    }
    if (clientBlogInFlight) {
      return clientBlogInFlight;
    }
  }

  const fetchPromise = (async () => {
    try {
      const cmsPosts = await sanityClient.fetch<BlogPost[]>(
        BLOG_POST_GROQ,
        {},
        {
          next: { tags: ["blog"] },
        }
      );

      if (!cmsPosts || cmsPosts.length === 0) {
        return staticBlogPosts.filter((p) => !isHiddenSmeBlogPost(p));
      }

      const visibleCmsPosts = cmsPosts.filter((p) => !isHiddenSmeBlogPost(p));
      const cmsSlugs = new Set(visibleCmsPosts.map((p) => p.slug));
      const mergedStatic = staticBlogPosts.filter(
        (sp) => !isHiddenSmeBlogPost(sp) && !cmsSlugs.has(sp.slug)
      );

      const result = [...visibleCmsPosts, ...mergedStatic].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      if (typeof window !== "undefined") {
        clientBlogCache = { data: result, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS };
      }
      return result;
    } catch (error) {
      console.error("[Sanity Fetch Error] Falling back to staticBlogPosts:", error);
      return staticBlogPosts.filter((p) => !isHiddenSmeBlogPost(p));
    } finally {
      if (typeof window !== "undefined") {
        clientBlogInFlight = null;
      }
    }
  })();

  if (typeof window !== "undefined") {
    clientBlogInFlight = fetchPromise;
  }
  return fetchPromise;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const allPosts = await getBlogPosts();
  return allPosts.find((p) => p.slug === slug) || null;
}
