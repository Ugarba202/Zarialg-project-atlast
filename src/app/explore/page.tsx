import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { ExplorerPreview } from "@/components/explorer/explorer-preview";
import { parseLocations } from "@/lib/explorer/locations";
import "./explorer.css";

export const metadata: Metadata = {
  title: "Explore projects",
  description: "Browse constituency projects by category, location and status.",
};

async function Explorer() {
  const host = (await headers()).get("host") ?? "";
  // Drafts are supplied only by the local review environment. Never bundle them into a deployment.
  const {
    ATLAS_REVIEW_LOCATIONS: input,
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: key,
    NEXT_PUBLIC_GOOGLE_MAP_ID: mapId,
  } = process.env;
  if (!input || process.env.VERCEL || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)) {
    return <ExplorerPreview />;
  }
  let locations;
  try {
    locations = parseLocations(input);
  } catch {
    return (
      <p role="alert" className="wrap py-10">
        The review locations could not be read. Check their GeoJSON points and project IDs.
      </p>
    );
  }
  return (
    <ExplorerPreview
      config={{ locations, apiKey: key?.trim() ?? "", mapId: mapId?.trim() || "DEMO_MAP_ID" }}
    />
  );
}

export default function Explore() {
  return (
    <Suspense
      fallback={
        <p className="wrap py-10" role="status">
          Loading projects…
        </p>
      }
    >
      <Explorer />
    </Suspense>
  );
}
