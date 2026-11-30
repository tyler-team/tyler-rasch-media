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

export async function GET() {
  try {
    const releases = await getPressReleases();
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
