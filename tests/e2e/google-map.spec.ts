import { expect, test } from "@playwright/test";
import { mapBaseURL } from "./map-fixtures";

test.use({ baseURL: mapBaseURL });

const maps = "https://maps.googleapis.com/maps/api/js**";
test.beforeEach(async ({ page }) => {
  await page.route("**/_next/image**", (route) =>
    route.fulfill({ path: "public/images/constituency-crest.jpg" }),
  );
});
const mockSdk = `
  class FakeMap {
    constructor(el, options) {
      this.el = el;
      this.zoom = options.zoom;
      this.events = {};
      document.body.dataset.loads = String(Number(document.body.dataset.loads || 0) + 1);
      el.textContent = "Simulated map for tests";
    }
    addListener(name, handler) {
      this.events[name] = handler;
      return {remove: () => delete this.events[name]};
    }
    getDiv() {return this.el;}
    getProjection() {return {fromLatLngToPoint: p => ({x:p.lng,y:p.lat})};}
    getZoom() {return this.zoom;}
    setCenter(p) {this.el.dataset.center = JSON.stringify(p);}
    setMapTypeId(type) {this.el.dataset.type = type;}
    setZoom(z) {
      this.zoom = z;
      this.el.dataset.zoom = String(z);
      setTimeout(() => { this.events.idle?.(); this.events.tilesloaded?.(); });
    }
    fitBounds(b) {this.setZoom(b.east - b.west > .01 ? 13 : 17);}
  }
  class Marker extends HTMLElement {
    constructor(options) {
      super();
      this.setAttribute("role","button");
      this.setAttribute("aria-label",options.title);
      this.style.display = "inline-block";
      this.style.margin = "180px 20px 0";
      this.tabIndex = 0;
      this.onclick = () => this.dispatchEvent(new Event("gmp-click"));
      this.onkeydown = (e) => {if (e.key === "Enter") this.click()};
      this.map = options.map;
    }
    set map(m){ if (m) m.el.append(this); else this.remove(); }
  }
  customElements.define("test-marker",Marker);
  google.maps.marker = {AdvancedMarkerElement: Marker};
  google.maps.importLibrary = async lib => lib === "maps" ? {Map: FakeMap} : google.maps.marker;
  google.maps.__ib__();
`;

test("review uses a single map across filtering, grouping, zoom, selection and gallery history", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  let requests = 0;
  await page.route(maps, (route) => {
    requests++;
    return route.fulfill({ contentType: "text/javascript", body: mockSdk });
  });
  await page.goto("/explore");
  const canvas = page.locator(".google-canvas");
  const group = page.getByRole("button", { name: "Zoom to 2 locations" });
  await group.click();
  const pin = page.getByRole("button", { name: "Select Example school on map" });
  await pin.press("Enter");
  await expect(page.getByRole("button", { name: "Example school", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(canvas).toHaveAttribute("data-center", '{"lat":2,"lng":1}');
  await expect(canvas).toHaveAttribute("data-zoom", "18");
  await page.getByRole("button", { name: "Satellite" }).click();
  await expect(canvas).toHaveAttribute("data-type", "satellite");
  await page.getByRole("button", { name: "View details", exact: true }).click();
  await page.getByRole("button", { name: "Enlarge photo" }).click();
  const gallery = page.getByRole("dialog");
  await gallery.getByRole("button", { name: "Next photo" }).click();
  await expect(gallery).toContainText("2 / 2 · second");
  await page.keyboard.press("ArrowLeft");
  await expect(gallery).toContainText("1 / 2 · first");
  await page.keyboard.press("Escape");
  await expect(gallery).toBeHidden();
  await page.goBack();
  await page.getByRole("button", { name: "Example centre", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-center", '{"lat":2,"lng":1.001}');
  await page.getByRole("button", { name: "Reset map view" }).click();
  await expect(group).toBeVisible();
  await page.getByRole("searchbox").fill("nothing");
  await expect(page.getByText("No review locations match these filters.")).toBeVisible();
  await page.getByRole("searchbox").fill("water");
  await expect(canvas).toHaveAttribute("data-center", '{"lat":2.03,"lng":1.04}');
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await page.getByRole("searchbox").fill("List only");
  await expect(page.getByText("No mapped locations")).toBeVisible();
  await page.getByRole("button", { name: "List only project", exact: true }).click();
  await expect(page.getByRole("button", { name: "View on map" })).toHaveCount(0);
  await page.goBack();
  await page.getByRole("searchbox").fill("");
  await expect(group).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-loads", "1");
  expect(requests).toBe(1);
  expect(errors).toEqual([]);
});

test("the mobile list defers Google until the map is visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let requests = 0;
  await page.route(maps, (route) => {
    requests++;
    return route.fulfill({ contentType: "text/javascript", body: mockSdk });
  });
  await page.goto("/explore?view=list");
  await expect(page.getByRole("listitem")).toHaveCount(4);
  expect(requests).toBe(0);
  await page.getByRole("button", { name: "Example centre", exact: true }).click();
  await expect(page.locator(".google-canvas")).toHaveAttribute("data-zoom", "17");
  await page.getByRole("button", { name: "View details", exact: true }).click();
  await expect(page.getByText("Location under review")).toBeVisible();
  await page.getByRole("button", { name: "View on map" }).click();
  await expect(page.getByRole("heading", { name: "Example centre" })).toBeVisible();
  expect(requests).toBe(1);
});

test("a delayed Google response recovers without a second map load", async ({ page }) => {
  const pending = Promise.withResolvers<void>();
  let requests = 0;
  await page.clock.install();
  await page.route(maps, async (route) => {
    requests++;
    await pending.promise;
    await route.fulfill({ contentType: "text/javascript", body: mockSdk });
  });
  const requested = page.waitForRequest(maps);
  await page.goto("/explore", { waitUntil: "domcontentloaded" });
  await requested;
  await page.clock.fastForward(20_000);
  await expect(page.getByText("Google Maps is still loading")).toBeVisible();
  await page.getByRole("searchbox").fill("centre");
  await expect(page.getByRole("listitem")).toHaveCount(1);
  pending.resolve();
  await expect(page.getByRole("button", { name: "Select Example centre on map" })).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-loads", "1");
  expect(requests).toBe(1);
});

for (const error of ["offline", "denied"]) {
  test(`map ${error} keeps the location list accessible`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.route(maps, (route) =>
      error === "offline"
        ? route.abort()
        : route.fulfill({ contentType: "text/javascript", body: "window.gm_authFailure()" }),
    );
    await page.goto("/explore");
    await expect(page.getByText("Google Maps unavailable", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "View list" }).click();
    await expect(page.getByRole("listitem")).toHaveCount(4);
    await page.getByRole("button", { name: "View details for Example centre" }).click();
    await expect(page.getByText("No photograph available")).toBeVisible();
  });
}
