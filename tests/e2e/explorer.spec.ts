import { expect, test, type Page } from "@playwright/test";
import { join } from "node:path";

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    fullPage: true,
    animations: "disabled",
    path: join(test.info().project.outputDir, "screenshots", name + ".png"),
  });
}

test("desktop cards, search, status and pins use the same examples", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/explore?category=education");
  const map = page.getByRole("region", { name: "Fictional map preview" });
  const projects = page.getByRole("list", { name: "Fictional projects" });
  const pins = map.getByRole("button", { name: /on diagram/ });
  const cards = projects.getByRole("listitem");
  await expect(pins).toHaveCount(3);
  await expect(cards).toHaveCount(3);
  await expect(cards.getByText("Placeholder", { exact: true })).toHaveCount(3);
  const crests = cards.locator('figure img[src*="constituency-crest.jpg"]');
  await expect(crests).toHaveCount(3);
  await crests.evaluateAll((images: HTMLImageElement[]) =>
    Promise.all(images.map((img) => img.decode())),
  );
  await capture(page, "schools-desktop");
  await map.getByRole("button", { name: /Select School project B/ }).click();
  await expect(
    projects.getByRole("button", { name: "School project B", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(map.getByRole("heading")).toHaveText("School project B");
  await projects.getByRole("button", { name: "Learning centre C", exact: true }).press("Enter");
  await expect(map.getByRole("button", { name: /Select Learning centre/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await map.getByRole("button", { name: "Close summary" }).click();
  await expect(map.getByRole("heading")).toHaveCount(0);

  await page.getByLabel("Project status").selectOption("Completed");
  await expect(pins).toHaveCount(1);
  await expect(cards).toHaveCount(1);
  await page.getByRole("searchbox").fill("classroom");
  await expect(cards).toHaveCount(0);
  await expect(pins).toHaveCount(0);
  await expect(page.getByText("No fictional projects match these filters.")).toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.getByLabel("Project status")).toHaveValue("");
  await expect(pins).toHaveCount(10);
  await expect(cards).toHaveCount(10);
  await map.getByRole("button", { name: /Select Skills centre/ }).click();
  await expect(
    projects.getByRole("button", { name: "Skills centre A", exact: true }),
  ).toBeInViewport();
});

test("diagram controls stay local and disclose unavailable satellite imagery", async ({ page }) => {
  await page.goto("/explore?category=roads");
  await expect(page.getByText("Placeholder", { exact: true })).toHaveCount(0);
  const map = page.getByRole("region", { name: "Fictional map preview" });
  await map.getByRole("button", { name: "Satellite" }).click();
  await expect(map.getByRole("status")).toContainText("requires a live Google map");
  await map.getByRole("button", { name: "Got it" }).click();
  await map.getByRole("button", { name: "Zoom in" }).click();
  await expect(map.getByRole("button", { name: "Zoom out" })).toBeEnabled();
  await map.getByRole("button", { name: "Reset map view" }).click();
  await expect(map.getByRole("button", { name: "Zoom out" })).toBeDisabled();
  await expect(map.getByText(/No real locations/)).toBeVisible();
});

for (const [width, height] of [
  [360, 800],
  [390, 844],
  [768, 1024],
]) {
  test(`map, list, details and browser history at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/explore?category=education");
    const map = page.getByRole("region", { name: "Fictional map preview" });
    const summary = page.getByRole("complementary", { name: "Selected project" });
    await map.getByRole("button", { name: /Select School project B/ }).click();
    await expect(summary).toContainText("School project B");
    await capture(page, `schools-${width}`);
    await summary.getByRole("button", { name: "View details" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("School project B");
    const placeholder = page.getByRole("figure", { name: "School photo placeholder" });
    await expect(placeholder.getByText("School photo placeholder")).toBeVisible();
    await placeholder.locator("img").evaluate((image: HTMLImageElement) => image.decode());
    await expect(placeholder.locator("img")).toHaveAttribute("src", /constituency-crest\.jpg/);
    await expect(page.getByText("Fictional project", { exact: true })).toBeVisible();
    await capture(page, `detail-${width}`);
    await page.goBack();
    await expect(summary).toContainText("School project B");
    await expect(summary.getByRole("button", { name: "View details" })).toBeFocused();
    await page.getByRole("button", { name: "List (3)" }).click();
    await expect(map).toBeHidden();
    await expect(page.getByRole("listitem")).toHaveCount(3);
    await capture(page, `list-${width}`);
    await page.getByRole("button", { name: "View details for Learning centre C" }).click();
    await page.getByRole("button", { name: "Back to list" }).click();
    await expect(
      page.getByRole("button", { name: "Learning centre C", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Classroom project A", exact: true }).click();
    await expect(map).toBeVisible();
    await expect(summary).toContainText("Classroom project A");
    await summary.getByRole("button", { name: "View details" }).click();
    await page.getByRole("button", { name: "View on preview map" }).click();
    await expect(summary).toContainText("Classroom project A");
    await page.getByRole("searchbox").fill("no matches");
    await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByRole("button", { name: "List (10)" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("enlarged mobile controls, marker labels and list reflow at 200% text", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/explore");
  await page.addStyleTag({ content: "html { font-size:200% }" });
  await expect(page.getByRole("searchbox")).toBeVisible();
  const toggle = page.getByRole("button", { name: "Map", exact: true });
  expect(await toggle.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await capture(page, "explore-text-200");
  await page.getByRole("button", { name: "List (10)" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
