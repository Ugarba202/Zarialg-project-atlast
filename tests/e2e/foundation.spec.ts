import { expect, test, type Locator, type Page } from "@playwright/test";
import { join } from "node:path";

const screens = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
  { width: 1920, height: 900 },
];

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

// Count rendered text fragments, excluding icons, padding and minimum tap targets.
async function textLines(locator: Locator) {
  return locator.evaluate((element) => {
    const text = Array.from(element.childNodes).find(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
    );
    if (!text) throw new Error("Expected visible link text");
    const range = document.createRange();
    range.selectNodeContents(text);
    return range.getClientRects().length;
  });
}

for (const viewport of screens) {
  test(`foundation pages at ${viewport.width}px`, async ({ page, baseURL }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith("http") && url.origin !== baseURL) {
        errors.push(`Unexpected request to ${url.origin}`);
      }
    });
    await page.setViewportSize(viewport);

    for (const [name, route] of [
      ["home", "/"],
      ["about", "/about"],
      ["explore", "/explore"],
    ]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const header = page.getByRole("banner");
      const brand = header.getByRole("link", { name: "Zaria Federal Constituency", exact: true });
      await expect(brand).toHaveAttribute("href", "/");
      const logo = brand.locator("img");
      await logo.evaluate((image: HTMLImageElement) => image.decode());
      await expect(logo).toHaveAttribute("src", /constituency-crest\.jpg/);
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
        "href",
        "/images/constituency-crest.jpg",
      );
      await expect(page).toHaveTitle(/Zaria Federal Constituency/);
      await expect(
        page.getByText(/Zaria Project Atlas|Prototype|Fictional project data/i),
      ).toHaveCount(0);
      if (name === "explore") {
        await expect(page.getByText(/Not an official government website/)).toBeVisible();
        await expect(page.getByText(/Fictional examples · Google Maps unavailable/)).toBeVisible();
      }
      await expectNoOverflow(page);
      const language = page.getByRole("combobox", { name: "Interface language" });
      await expect(language).toHaveValue("en");
      await expect(language.locator('option[value="ha"]')).toBeDisabled();
      await expect(language.locator('option[value="ha"]')).toHaveText(/pending review/i);
      const languageSize = await language.boundingBox();
      expect(languageSize?.height).toBeGreaterThanOrEqual(44);
      expect(languageSize?.width).toBeGreaterThanOrEqual(44);
      const visibleLabel = language.locator("..").locator("span:visible");
      expect(
        await visibleLabel.evaluate(
          (label) => label.clientHeight / parseFloat(getComputedStyle(label).lineHeight),
        ),
      ).toBeLessThanOrEqual(1);

      if (name === "home") {
        await expect(
          page.getByRole("region", { name: "Browse by category" }).getByRole("link"),
        ).toHaveCount(8);
        const primary = await page.getByRole("link", { name: "Explore projects" }).boundingBox();
        const secondary = await page.getByRole("link", { name: "How it works" }).boundingBox();
        expect(Math.abs(primary!.y - secondary!.y)).toBeLessThan(8);
        const hero = page.getByRole("region", { name: "Rt. Hon. Abbas Tajudeen" });
        expect(await textLines(hero.getByRole("heading"))).toBe(1);
        await expect(hero.getByText(/The Speaker.*Iyan Zazzau/)).toBeVisible();
        await expect(hero.getByText("Zaria Federal Constituency Projects")).toBeVisible();
        await expect(page.getByText(/Review locations and fictional examples/)).toBeVisible();
        const photo = hero.getByRole("img", { name: /Abbas Tajudeen/ });
        await photo.evaluate((image: HTMLImageElement) => image.decode());
        await expect(photo).toHaveCSS("object-fit", "cover");
        expect(await photo.boundingBox()).toEqual(await hero.boundingBox());
      } else if (name === "about") {
        await expect(page.getByRole("link", { name: "Office of the Speaker" })).toHaveAttribute(
          "href",
          "https://officeofthespeaker.ng/",
        );
      }
      await page.screenshot({
        path: join(testInfo.project.outputDir, "screenshots", `${name}-${viewport.width}.png`),
        fullPage: true,
      });
    }
    expect(errors).toEqual([]);
  });
}

test("keyboard skip link reaches content and the primary action", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  const explore = page.getByRole("link", { name: "Explore projects" });
  await expect(explore).toBeFocused();
  await expect(explore).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/explore");
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Explore projects" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.getByText(/Fictional examples · Google Maps unavailable/)).toBeVisible();
});

test("mobile navigation closes on Escape, outside click and route changes", async ({ page }) => {
  await page.setViewportSize(screens[0]);
  await page.goto("/");
  const menu = page.getByRole("button", { name: /navigation/ });
  const nav = page.getByRole("navigation", { name: "Main" });
  await menu.click();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Home" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("heading", { name: "Browse by category" }).click();
  await expect(nav).toBeHidden();
  await menu.click();
  await nav.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");
  await expect(nav).toBeHidden();
});

test("category and methodology links work without publishing data", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Roads" }).click();
  await expect(page).toHaveURL("/explore?category=roads");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Roads");
  await expect(page.getByRole("button", { name: "Roads", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goBack();
  await expect(page).toHaveURL("/");
  await page.getByRole("link", { name: "View methodology" }).click();
  await expect(page).toHaveURL("/about#methodology");
  await expect(
    page.getByRole("heading", { name: "How we review project information" }),
  ).toBeInViewport();
  await page.goto("/explore?category=unpublished");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Explore projects");
});

test("enlarged text reflows and reduced motion disables transitions", async ({ page }) => {
  await page.setViewportSize(screens[0]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await expectNoOverflow(page);
  const brand = page.getByRole("link", { name: "Zaria Federal Constituency" });
  expect(await textLines(brand)).toBeLessThanOrEqual(2);
  const education = page.getByRole("link", { name: "Education" });
  expect(await textLines(education)).toBe(1);
  await page.screenshot({ path: "test-results/screenshots/text-200.png", fullPage: true });
  await expect(page.getByRole("link", { name: "Explore projects" })).toHaveCSS(
    "transition-duration",
    "0s",
  );
});

test("unknown pages return 404 and provide a way home", async ({ page }) => {
  const response = await page.goto("/unknown-page");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Return home" }).click();
  await expect(page).toHaveURL("/");
});
