import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = {
  _type?: string;
  type?: string;
  slug?: { current?: string };
  lang?: "ko" | "en";
  translatedSlug?: string;
};

function bustTagImmediate(tag: string) {
  try {
    (revalidateTag as any)(tag, { expire: 0 });
  } catch {
    try {
      (revalidateTag as any)(tag, "default");
    } catch {
      (revalidateTag as any)(tag);
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.SANITY_REVALIDATE_SECRET;
    if (!secret) {
      return new NextResponse("Missing SANITY_REVALIDATE_SECRET", { status: 500 });
    }

    // Support direct header/bearer secret from n8n (Track C ① Dossier Auto-Publish)
    // as well as Sanity HMAC-signed webhook payloads via parseBody.
    const headerSecret =
      req.headers.get("x-revalidate-secret")?.trim() ||
      (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();

    let body: WebhookPayload | null = null;
    if (headerSecret && headerSecret === secret) {
      body = (await req.json().catch(() => ({}))) as WebhookPayload;
    } else {
      const parsed = await parseBody<WebhookPayload>(req, secret);
      if (!parsed.isValidSignature) {
        return new NextResponse(JSON.stringify({ message: "Invalid signature" }), { status: 401 });
      }
      body = parsed.body;
    }

    const docType = (body?.type || body?._type || "").trim();
    if (!docType) {
      return new NextResponse(JSON.stringify({ message: "Bad Request: missing type or _type" }), { status: 400 });
    }

    const revalidatedTags: string[] = [];
    if (docType === "dossier" || docType === "all") {
      bustTagImmediate("dossier");
      revalidatedTags.push("dossier");
      revalidatePath("/api/1bws-dossiers");
    }
    if (docType === "dispatch" || docType === "weeklyDispatch" || docType === "all") {
      bustTagImmediate("dispatch");
      revalidatedTags.push("dispatch");
    }
    if (docType === "pressRelease" || docType === "press" || docType === "blog" || docType === "all" || !revalidatedTags.length) {
      bustTagImmediate("press");
      bustTagImmediate("blog");
      revalidatedTags.push("press", "blog");
    }

    revalidatePath("/");
    revalidatePath("/en");
    revalidatePath("/press");
    revalidatePath("/ko/press");
    revalidatePath("/en/press");
    revalidatePath("/ko/press/[slug]", "page");
    revalidatePath("/en/press/[slug]", "page");
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/sitemap.xml");

    if (body?.slug?.current) {
      revalidatePath(`/ko/press/${body.slug.current}`);
      revalidatePath(`/en/press/${body.slug.current}`);
      revalidatePath(`/blog/${body.slug.current}`);
    }
    if (body?.translatedSlug) {
      revalidatePath(`/ko/press/${body.translatedSlug}`);
      revalidatePath(`/en/press/${body.translatedSlug}`);
    }

    return NextResponse.json({
      revalidated: true,
      type: docType,
      tags: revalidatedTags,
      now: Date.now(),
      slug: body?.slug?.current ?? null,
    });
  } catch (err: any) {
    console.error("[Webhook Error]:", err);
    return new NextResponse(err.message, { status: 500 });
  }
}
