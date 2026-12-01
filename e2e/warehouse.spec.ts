import { expect, test, type Page } from "@playwright/test";

const technicianUser = process.env.EVAL_TECHNICIAN_USERNAME || "demo_technician";
const technicianPass = process.env.EVAL_TECHNICIAN_PASSWORD || "local-dev-technician-pass";
const auditorUser = process.env.EVAL_AUDITOR_USERNAME || "demo_auditor";
const auditorPass = process.env.EVAL_AUDITOR_PASSWORD || "local-dev-auditor-pass";
const adminUser = process.env.EVAL_ADMIN_USERNAME || "demo_admin";
const adminPass = process.env.EVAL_ADMIN_PASSWORD || "local-dev-admin-pass";

async function login(page: Page, username: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Warehouse map" })).toBeVisible();
}

test("technician can load and unload a pallet through the map", async ({ page }) => {
  const suffix = Date.now().toString().slice(-8);
  const palletNumber = `P-TEST-${suffix}`;
  const barcode = `BC-TEST-${suffix}`;

  await login(page, technicianUser, technicianPass);
  await expect(page.getByRole("grid", { name: "Warehouse floor" })).toBeVisible();
  await expect(page.getByRole("gridcell", { name: /A1 Transfer/ })).toBeVisible();
  await expect(page.getByRole("gridcell", { name: /B2 Free|B2 Occupied/ })).toBeVisible();

  await page.getByRole("button", { name: "Load pallet" }).click();
  await page.getByLabel("Pallet number").fill(palletNumber);
  await page.getByLabel("Barcode").fill(barcode);
  await page.getByLabel("Item / product name").fill("Playwright sample pack");
  await page.getByLabel("Quantity").fill("4");
  const destination = await page.getByLabel("Destination").inputValue();
  if (!destination) {
    await page.getByLabel("Destination").selectOption({ index: 1 });
  }
  const chosen = await page.getByLabel("Destination").inputValue();
  await page.getByRole("button", { name: "Submit load" }).click();
  await expect(page.getByText(`Pallet ${palletNumber} loaded to ${chosen}`)).toBeVisible();
  await expect(page.getByRole("gridcell", { name: new RegExp(`${chosen} Occupied pallet ${palletNumber}`) })).toBeVisible();

  await page.getByRole("gridcell", { name: new RegExp(`${chosen} Occupied`) }).click();
  await expect(page.getByText(`Pallet: ${palletNumber}`)).toBeVisible();
  await page.getByRole("button", { name: "Unload" }).click();
  await expect(page.getByText(`Pallet ${palletNumber} returned through A1`)).toBeVisible();
  await expect(page.getByRole("gridcell", { name: new RegExp(`${chosen} Free`) })).toBeVisible();
});

test("auditor can view the map and dashboard but not load stock", async ({ page }) => {
  await login(page, auditorUser, auditorPass);
  await expect(page.getByRole("button", { name: "Load pallet" })).toHaveCount(0);
  await page.getByRole("link", { name: "Auditor dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Auditor dashboard" })).toBeVisible();
  await expect(page.getByText("Occupied storage")).toBeVisible();
});

test("admin can open user administration", async ({ page }) => {
  await login(page, adminUser, adminPass);
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "User administration" })).toBeVisible();
  await expect(page.getByRole("cell", { name: adminUser })).toBeVisible();
});

test("shuttle page shows identifier and battery", async ({ page }) => {
  await login(page, technicianUser, technicianPass);
  await page.getByRole("link", { name: "Shuttle" }).click();
  await expect(page.getByRole("heading", { name: "Shuttle status" })).toBeVisible();
  await expect(page.getByText("SHUTTLE-01")).toBeVisible();
  await expect(page.getByText(/Battery \d+%/)).toBeVisible();
});
