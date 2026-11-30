import { expect, test, type Page } from "@playwright/test";

async function capture(page: Page, path: string) {
  await page.screenshot({ path: "review/v3-" + path + ".png", animations: "disabled", scale: "css" });
}

test("campaign navigation, watch anatomy, and configuration", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "mobile-fallback";
  const errors: string[] = [];
  const failedAssets: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", (response) => { if (response.status() >= 400) failedAssets.push(response.url()); });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveTitle("VELORA — The Art of Time");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/The Art of\s*Time/);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.mouse.click(5, 110);
  await page.locator(".opening-image img").evaluate((image: HTMLImageElement) => image.decode());
  await capture(page, isMobile ? "mobile-hero" : "desktop-hero");

  if (isMobile) {
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Time Studio" }).click();
    await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  } else {
    await page.getByRole("link", { name: "Enter the Time Studio" }).click();
  }
  await expect(page).toHaveURL(/#time-studio$/);
  await page.locator("#meridian").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  const journey = page.locator(".journey");
  const rail = page.getByRole("navigation", { name: "Exhibition chapters" });
  const expectedRenderer = isMobile ? "illustration" : "webgl";
  await expect(journey).toHaveAttribute("data-chapter", "meridian");
  await expect(journey.locator(".watch-stage")).toHaveAttribute("data-renderer", expectedRenderer);
  if (!isMobile) await capture(page, "form");

  await rail.getByRole("link", { name: /Anatomy/ }).click();
  await expect(journey).toHaveAttribute("data-chapter", "anatomy");
  await expect(rail.getByRole("link", { name: /Anatomy/ })).toHaveAttribute("aria-current", "step");
  const scrollToProgress = async (progress: number) => {
    await journey.evaluate((element, fraction) => {
      const bounds = element.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + bounds.top + (bounds.height - window.innerHeight) * fraction, behavior: "instant" });
    }, progress);
  };
  await scrollToProgress(.43);
  await expect(journey).toHaveAttribute("data-separated", "true");
  await scrollToProgress(.91);
  await expect(journey).toHaveAttribute("data-chapter", "reassembly");
  await expect(journey).toHaveAttribute("data-separated", "false");
  if (!isMobile) await capture(page, "reassembly");
  await scrollToProgress(.43);
  await expect(journey).toHaveAttribute("data-separated", "true");

  const movementPart = journey.getByRole("button", { name: /V01 calibre/ });
  await movementPart.click();
  await expect(movementPart).toHaveAttribute("aria-pressed", "true");
  await expect(journey.getByText(/automatic movement sits/)).toBeVisible();
  await capture(page, isMobile ? "mobile-anatomy" : "exploded-view");
  await journey.getByRole("button", { name: "Resume scroll sequence" }).click();
  await rail.getByRole("link", { name: /Movement/ }).click();
  await expect(journey).toHaveAttribute("data-chapter", "craft");
  await scrollToProgress(.73);
  await journey.locator(".journey-macro img").evaluate((image: HTMLImageElement) => image.decode());
  if (!isMobile) await capture(page, "movement");
  const craftsmanship = page.locator("#craftsmanship");
  await craftsmanship.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  await craftsmanship.locator("img").evaluate((image: HTMLImageElement) => image.decode());
  if (!isMobile) await capture(page, "craftsmanship");
  const config = page.locator("#configure");
  await config.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  await expect(config.locator(".watch-stage")).toHaveAttribute("data-renderer", expectedRenderer);
  await config.getByRole("radio", { name: "Warm bronze" }).check();
  const forest = config.getByRole("radio", { name: "Deep forest" });
  await forest.focus();
  await forest.press("ArrowRight");
  await expect(config.getByRole("radio", { name: "Obsidian" })).toBeChecked();
  await config.getByRole("radio", { name: "Titanium bracelet" }).check();
  await expect(config.locator("figure")).toHaveAttribute("data-finish", "bronze");
  await expect(config.locator("figure")).toHaveAttribute("data-strap", "bracelet");
  await expect(config.locator(".config-summary")).toHaveText("Warm bronze · Obsidian · Titanium bracelet");
  if (isMobile) {
    await expect(config.locator("svg")).toBeVisible();
    await expect(config.locator('svg stop[stop-color="#a58361"]')).toHaveCount(2);
    await expect(config.locator('svg stop[stop-color="#282a28"]')).toHaveCount(2);
  } else {
    await expect(config.locator("canvas")).toBeVisible();
  }

  const inspect = config.getByRole("button", { name: "Inspect" });
  await inspect.click();
  await expect(inspect).toHaveAttribute("aria-pressed", "true");
  await inspect.click();
  await expect(inspect).toHaveAttribute("aria-pressed", "false");
  await config.getByRole("button", { name: "Show caseback" }).click();
  await expect(config.getByRole("button", { name: "Show dial" })).toBeVisible();
  if (!isMobile) {
    // Allow the studio camera to finish the half-turn before documenting the caseback.
    await page.waitForTimeout(550);
    await capture(page, "caseback");
  }
  await config.getByRole("button", { name: "Show dial" }).click();
  if (!isMobile) await page.waitForTimeout(550);
  if (isMobile) await config.locator(".config-visual").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  await capture(page, isMobile ? "mobile-configurator" : "configurator");

  await config.getByRole("button", { name: "Share configuration" }).click();
  const shareLink = await config.getByRole("textbox", { name: "Configuration link" }).inputValue();
  expect(new URL(shareLink).searchParams.get("finish")).toBe("bronze");
  await page.reload();
  await expect(config.getByRole("radio", { name: "Warm bronze" })).toBeChecked();
  await config.getByRole("button", { name: "Reset" }).click();
  await expect(config.getByRole("radio", { name: "Natural titanium" })).toBeChecked();
  await page.goto(shareLink);
  await expect(config.getByRole("radio", { name: "Warm bronze" })).toBeChecked();
  await config.getByRole("button", { name: "Reset" }).click();
  await expect(page).toHaveURL(/finish=titanium/);

  await expect(page.getByRole("heading", { name: /Technical specifications/ })).toBeAttached();
  await expect(page.getByText("Water resistance target")).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  if (!isMobile) {
    await page.locator("#specifications").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
    await capture(page, "specifications");
    await page.locator(".closing").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
    await page.locator(".closing img").evaluate((image: HTMLImageElement) => image.decode());
    await capture(page, "closing");
  }
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page).toHaveURL(/#top$/);
  expect(errors).toEqual([]);
  expect(failedAssets).toEqual([]);
});

test("key sections fit representative viewport widths", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "The desktop browser also checks each responsive width.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const sizes = [[1920, 1080], [1440, 900], [1366, 768], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 800]];
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => {
      const content = [...document.querySelectorAll("h1, h2, .site-header, .config-panel, .site-footer")];
      return content.filter((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.left < 0 || bounds.right > window.innerWidth + 1 || element.scrollWidth > element.clientWidth + 1;
      }).map((element) => element.textContent);
    }), { message: `${width} × ${height}` }).toEqual([]);
    if (width === 1920 || width === 768) {
      await page.locator(".opening-image img").evaluate((image: HTMLImageElement) => image.decode());
      await capture(page, width === 1920 ? "recording-hero" : "tablet-hero");
    }
  }
  const config = page.locator("#configure");
  await config.locator(".config-visual").evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  await expect(config.locator(".watch-stage")).toHaveAttribute("data-renderer", "webgl", { timeout: 25000 });
  await capture(page, "narrow-webgl");
});

test("Time Studio synchronizes the dial and light with a 24-hour control", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "mobile-fallback";
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.setFixedTime(new Date(2026, 4, 12, 9, 42, 0));
  await page.goto("/#time-studio");
  const studio = page.locator("#time-studio");
  const slider = studio.getByRole("slider", { name: "Time of day" });
  await expect(studio.locator(".watch-stage")).toHaveAttribute("data-renderer", isMobile ? "illustration" : "webgl", { timeout: 25000 });
  await expect(studio.locator("output")).toHaveText("12:00");

  const renderedSkies = new Set<string>();
  for (const [name, displayedTime] of [["First Light", "06:00"], ["High Noon", "12:00"], ["Golden Hour", "18:00"], ["After Hours", "00:00"]]) {
    const preset = studio.getByRole("button", { name: new RegExp(name) });
    if (isMobile) await preset.tap();
    else await preset.click();
    await expect(preset).toHaveAttribute("aria-pressed", "true");
    await expect(studio).toHaveAttribute("data-light", name);
    renderedSkies.add(await studio.evaluate((element) => getComputedStyle(element).backgroundColor));
    await expect(studio.locator("output")).toHaveText(displayedTime);
    const hourAngle = Number(await studio.locator(".time-object").getAttribute("data-hour-angle"));
    expect(hourAngle).toBeCloseTo(displayedTime === "06:00" || displayedTime === "18:00" ? -Math.PI : 0);
    if (isMobile && displayedTime === "06:00") await expect(studio.locator('svg [data-watch-hand="hour"][transform="rotate(180)"]')).toBeVisible();
    if (!isMobile || displayedTime === "18:00") {
      await studio.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
      await capture(page, (isMobile ? "mobile-" : "") + name.toLowerCase().replace(" ", "-"));
    }
  }

  expect(renderedSkies.size).toBe(4);
  if (isMobile) {
    await slider.scrollIntoViewIfNeeded();
    const bounds = await slider.boundingBox();
    if (!bounds) throw new Error("The timeline is not visible");
    await slider.tap({ position: { x: bounds.width * .4, y: bounds.height / 2 } });
    await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(0);
  }

  await slider.focus();
  await slider.press("End");
  await expect(studio.locator("output")).toHaveText("23:59");
  await slider.press("ArrowLeft");
  await expect(studio.locator("output")).toHaveText("23:58");
  const lastMinute = Number(await studio.locator(".time-object").getAttribute("data-minute-angle"));
  expect(lastMinute).toBeCloseTo(-58 * Math.PI / 30);
  await studio.getByRole("button", { name: "Use local time" }).click();
  await expect(studio.locator("output")).toHaveText("09:42");
  expect(errors).toEqual([]);
});
