import { NextResponse } from "next/server";
import { getPressReleases, isEnglishPressRelease, urlFor } from "@/lib/sanity";

export const revalidate = 60;

function normalizeBodyBlocks(rawBody: any[]): Array<{ type: "text" | "image"; text?: string; url?: string; caption?: string; alt?: string }> {
  if (!Array.isArray(rawBody)) return [];
  const out: Array<{ type: "text" | "image"; text?: string; url?: string; caption?: string; alt?: string }> = [];

  for (const block of rawBody) {
    if (typeof block === "string" && block.trim()) {
      out.push({ type: "text", text: block.trim() });
    } else if (block && block._type === "textBlock" && block.text) {
      out.push({ type: "text", text: String(block.text).trim() });
    } else if (block && block._type === "image" && block.asset) {
      try {
        const imgUrl = urlFor(block).width(1200).auto("format").url();
        out.push({
          type: "image",
          url: imgUrl,
          caption: block.caption || "",
          alt: block.alt || block.caption || "1BWS Press Photo",
        });
      } catch {
        // skip unresolved image ref
      }
    }
  }
  return out;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const draftId = (searchParams.get("draft") || "").trim();
    const token = (searchParams.get("token") || "").trim();

    if (draftId && token) {
      const previewUrl = `https://n8n.tylerrasch.com/webhook/1bws-pr-preview?draftId=${encodeURIComponent(draftId)}&token=${encodeURIComponent(token)}`;
      const res = await fetch(previewUrl, { cache: "no-store" });
      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: "Invalid preview token or draft not found" },
          { status: res.status === 403 ? 403 : 404, headers: { "Cache-Control": "no-store" } }
        );
      }
      const previewData = await res.json();
      const pr = previewData?.doc;
      if (!previewData?.ok || !pr) {
        return NextResponse.json(
          { ok: false, error: "Draft document not found" },
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }
      const slug = typeof pr.slug === "string" ? pr.slug : pr.slug?.current || String(pr._id || "").replace(/^drafts\./, "");
      const isEn = pr.lang === "en" || slug.endsWith("-en") || isEnglishPressRelease({ ...pr, slug });
      const lang = isEn ? "en" : "ko";
      const bodyBlocks = normalizeBodyBlocks(pr.body || []);
      const firstBodyImg = bodyBlocks.find((b) => b.type === "image")?.url || "";
      let heroImageUrl = pr.heroImageUrl || pr.ogImageUrl || "";
      if (!heroImageUrl && pr.heroImage && pr.heroImage.asset) {
        try {
          heroImageUrl = urlFor(pr.heroImage).width(1400).auto("format").url();
        } catch {
          heroImageUrl = "";
        }
      }
      if (!heroImageUrl) heroImageUrl = firstBodyImg;

      const item = {
        id: pr._id || slug,
        slug,
        lang,
        isDraft: Boolean(previewData.isDraft),
        category: pr.category || "episode",
        date: (pr.date || "").slice(0, 10).replace(/-/g, "."),
        isoDate: (pr.date || "").slice(0, 10),
        title: pr.title || "",
        subtitle: pr.subtitle || "",
        byline: pr.byline || "",
        highlights: Array.isArray(pr.highlights) ? pr.highlights : [],
        intro5W1H: pr.intro5W1H || "",
        bodyBlocks,
        boilerplate: pr.boilerplate || "",
        heroImageUrl,
        heroImageCaption: pr.heroImage?.caption || pr.photoCaption || "",
        heroImageAlt: pr.heroImage?.alt || pr.title || "",
        youtubeUrl: pr.youtubeUrl || "",
        url: `/${lang}/press/${slug}`,
      };

      return NextResponse.json(
        { ok: true, isDraft: item.isDraft, item },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const releases = await getPressReleases({ site: "1bws" });
    const items = (releases || []).map((pr: any) => {
      const isEn = isEnglishPressRelease(pr);
      const lang = isEn ? "en" : "ko";
      const slug = pr.slug || "";
      const bodyBlocks = normalizeBodyBlocks(pr.body || []);
      const firstBodyImg = bodyBlocks.find((b) => b.type === "image")?.url || "";
      const heroImageUrl = pr.heroImageUrl || pr.ogImageUrl || firstBodyImg || "";

      return {
        id: pr._id || slug,
        slug,
        lang,
        category: pr.category || "episode",
        date: (pr.date || "").slice(0, 10).replace(/-/g, "."),
        isoDate: (pr.date || "").slice(0, 10),
        title: pr.title || "",
        subtitle: pr.subtitle || "",
        byline: pr.byline || "",
        highlights: Array.isArray(pr.highlights) ? pr.highlights : [],
        intro5W1H: pr.intro5W1H || "",
        bodyBlocks,
        boilerplate: pr.boilerplate || "",
        heroImageUrl,
        heroImageCaption: pr.heroImage?.caption || "",
        heroImageAlt: pr.heroImage?.alt || pr.title || "",
        youtubeUrl: pr.youtubeUrl || "",
        url: `/${lang}/press/${slug}`,
      };
    });

    return NextResponse.json(
      { ok: true, count: items.length, items },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to load press releases", items: [] },
      { status: 500 }
    );
  }
}
