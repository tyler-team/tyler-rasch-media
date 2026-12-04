import { Metadata } from "next";
import { headers } from "next/headers";
import { OpsDashboardClient } from "@/components/OpsDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "1BWS Internal Ops Command Center | ops.onebigworldshow.com",
  robots: { index: false, follow: false },
};

export default async function OpsPage() {
  const hdrs = await headers();
  const actorEmail = hdrs.get("x-cf-user-email") || "authenticated@tylerrasch.com";
  return <OpsDashboardClient actorEmail={actorEmail} />;
}
