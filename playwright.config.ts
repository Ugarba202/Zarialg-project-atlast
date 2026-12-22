import { defineConfig } from "@playwright/test";
import { mapBaseURL, mapFixtures } from "./tests/e2e/map-fixtures";

const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, browserName: "chromium", trace: "retain-on-failure" },
  webServer: [
    {
      command: "npm run start -- --hostname 127.0.0.1 --port 3100",
      url: baseURL,
      env: { ATLAS_REVIEW_LOCATIONS: "", NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: "" },
    },
    {
      command: "npm run start -- --hostname 127.0.0.1 --port 3112",
      url: mapBaseURL,
      env: {
        ATLAS_REVIEW_LOCATIONS: mapFixtures,
        NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: "mock-maps-key",
        NEXT_PUBLIC_GOOGLE_MAP_ID: "DEMO_MAP_ID",
      },
    },
  ],
});
