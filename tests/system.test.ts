import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  encryptSecret,
  decryptSecret,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "../src/lib/crypto";
import { prisma } from "../src/lib/prisma";

const PORT = 3124;
const BASE = `http://127.0.0.1:${PORT}`;

let serverProc: ChildProcess | null = null;

async function waitForServerReady(timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/api/public/bootstrap`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error("Next.js server did not become ready in time");
}

function extractCookie(setCookieHeader: string | null): string {
  if (!setCookieHeader) return "";
  return setCookieHeader.split(";")[0] || "";
}

async function loginAs(email: string, password: string): Promise<string> {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, rememberMe: true }),
  });
  assert.equal(res.status, 200, `Login failed for ${email}`);
  const cookie = extractCookie(res.headers.get("set-cookie"));
  assert.ok(cookie.includes("sap_session="));
  return cookie;
}

test.before(async () => {
  const nextBin = require.resolve("next/dist/bin/next");
  serverProc = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: process.cwd(),
    stdio: "pipe",
    env: { ...process.env, PORT: String(PORT) },
  });
  await waitForServerReady();
});

test.after(async () => {
  if (serverProc) {
    serverProc.kill();
    serverProc = null;
  }
  await prisma.$disconnect();
});

test("1. Crypto helpers encrypt/decrypt secrets and verify Razorpay HMAC signatures", () => {
  const secret = "SmtpSuperSecret!2026";
  const enc = encryptSecret(secret);
  assert.notEqual(enc, secret);
  assert.equal(decryptSecret(enc), secret);

  const rzpSecret = "rzp_test_secret_key";
  const orderId = "order_123";
  const paymentId = "pay_456";
  const sig = crypto.createHmac("sha256", rzpSecret).update(`${orderId}|${paymentId}`).digest("hex");

  assert.equal(verifyRazorpayPaymentSignature(orderId, paymentId, sig, rzpSecret), true);
  assert.equal(verifyRazorpayPaymentSignature(orderId, paymentId, "bad_sig", rzpSecret), false);

  const payload = JSON.stringify({ event: "payment.captured" });
  const whSig = crypto.createHmac("sha256", "whsec_test").update(payload).digest("hex");
  assert.equal(verifyRazorpayWebhookSignature(payload, whSig, "whsec_test"), true);
  assert.equal(verifyRazorpayWebhookSignature(payload, "wrong", "whsec_test"), false);
});

test("2. All public routes, admin auth redirects, and SEO sitemap behave properly", async () => {
  const routes = [
    "/",
    "/swami-samarth",
    "/math-information",
    "/darshan-aarti",
    "/events",
    "/gallery",
    "/seva",
    "/seva/annadan-seva",
    "/sevabhav",
    "/donate",
    "/contact",
    "/login",
    "/register",
    "/forgot-password",
    "/sitemap.xml",
  ];

  for (const r of routes) {
    const res = await fetch(`${BASE}${r}`);
    assert.equal(res.status, 200, `Expected 200 for ${r}, got ${res.status}`);
  }

  // Unauthenticated /admin redirects to /login
  const adminRedirect = await fetch(`${BASE}/admin`, { redirect: "manual" });
  assert.equal(adminRedirect.status, 307);
  assert.ok(adminRedirect.headers.get("location")?.includes("/login"));
});

test("3. RBAC enforcement across admin endpoints and roles", async () => {
  const unauthRes = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(unauthRes.status, 401);

  const unauthReceipt = await fetch(`${BASE}/api/donations/receipt/SAP-2026-1001`);
  assert.equal(unauthReceipt.status, 403);

  const devCookie = await loginAs("devotee@akkalkotpratishthan.org", "Devotee@2026!");
  const devAdminTry = await fetch(`${BASE}/api/admin/pages`, { headers: { Cookie: devCookie } });
  assert.equal(devAdminTry.status, 403);

  // Content Manager can access pages, but NOT settings
  const cmCookie = await loginAs("content@akkalkotpratishthan.org", "Manager@2026!");
  const cmPages = await fetch(`${BASE}/api/admin/pages`, { headers: { Cookie: cmCookie } });
  assert.equal(cmPages.status, 200);
  const cmSettings = await fetch(`${BASE}/api/admin/settings`, { headers: { Cookie: cmCookie } });
  assert.equal(cmSettings.status, 403);
});

test("4. Public contact, newsletter, volunteer, and honest Razorpay gateway check", async () => {
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "QA Tester",
      email: "qa-contact@example.org",
      phone: "+91 98765 00000",
      subject: "Automated QA Check",
      message: "Verifying real contact persistence in Sangli Math CMS.",
    }),
  });
  assert.equal(contactRes.status, 201);
  const contactData = (await contactRes.json()) as { id: string };

  const newsRes = await fetch(`${BASE}/api/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "qa-newsletter@example.org" }),
  });
  assert.equal(newsRes.status, 201);

  const volRes = await fetch(`${BASE}/api/volunteers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "QA Volunteer",
      email: "qa-vol@example.org",
      phone: "+91 98765 11111",
      initiative: "ANNADAN_SEVA",
      message: "Ready for Thursday Mahaprasad seva.",
    }),
  });
  assert.equal(volRes.status, 201);
  const volData = (await volRes.json()) as { volunteer: { id: string } };

  // Without RAZORPAY keys, must NOT simulate a fake payment
  const orderRes = await fetch(`${BASE}/api/donations/order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Test Donor",
      email: "donor@example.org",
      phone: "+91 98765 22222",
      amountRupees: 501,
      category: "ANNADAN_SEVA",
      paymentMode: "UPI",
    }),
  });
  assert.equal(orderRes.status, 503);
  const orderBody = (await orderRes.json()) as { configured: boolean };
  assert.equal(orderBody.configured, false);

  // Clean up test contact/newsletter/volunteer rows
  await prisma.contactMessage.delete({ where: { id: contactData.id } });
  await prisma.newsletterSubscriber.delete({ where: { email: "qa-newsletter@example.org" } });
  await prisma.volunteer.delete({ where: { id: volData.volunteer.id } });
});

test("5. Admin CMS Pages, Events + Registrations, and Donations Exports", async () => {
  const adminCookie = await loginAs("admin@akkalkotpratishthan.org", "Admin@2026!");

  // CMS Page CRUD
  const slug = `qa-page-${Date.now()}`;
  const createPageRes = await fetch(`${BASE}/api/admin/pages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      title: "QA Verification Page",
      slug,
      content: "<p>Live CMS page verified by QA suite.</p>",
      status: "PUBLISHED",
      showInMenu: false,
    }),
  });
  assert.equal(createPageRes.status, 201);
  const pageId = ((await createPageRes.json()) as { page: { id: string } }).page.id;

  const livePageRes = await fetch(`${BASE}/pages/${slug}`);
  assert.equal(livePageRes.status, 200);
  assert.ok((await livePageRes.text()).includes("QA Verification Page"));
  await prisma.page.delete({ where: { id: pageId } });

  // Event CRUD + Public Registration
  const evSlug = `qa-event-${Date.now()}`;
  const evRes = await fetch(`${BASE}/api/admin/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      title: "QA Special Abhishek",
      slug: evSlug,
      description: "Automated test special pooja event.",
      category: "SPECIAL_POOJA",
      eventDate: "2027-02-15",
      startTime: "07:00 AM",
      location: "Swami Samarth Math, Sangli",
      isPublished: true,
    }),
  });
  assert.equal(evRes.status, 201);
  const evId = ((await evRes.json()) as { event: { id: string } }).event.id;

  const evRegRes = await fetch(`${BASE}/api/events/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventId: evId,
      fullName: "Devotee QA",
      email: "devotee-qa@example.org",
      phone: "+91 98765 33333",
      devoteesCount: 2,
    }),
  });
  assert.equal(evRegRes.status, 201);

  const evDetailsRes = await fetch(`${BASE}/api/admin/events/${evId}`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(evDetailsRes.status, 200);
  const evDetails = (await evDetailsRes.json()) as { event: { registrations: Array<{ fullName: string }> } };
  assert.equal(evDetails.event.registrations.length, 1);
  assert.equal(evDetails.event.registrations[0].fullName, "Devotee QA");
  await prisma.event.delete({ where: { id: evId } });

  // Exports
  const xlsxRes = await fetch(`${BASE}/api/admin/donations/export?format=xlsx`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(xlsxRes.status, 200);
  assert.equal(Buffer.from(await xlsxRes.arrayBuffer()).subarray(0, 2).toString("ascii"), "PK");

  const receiptRes = await fetch(`${BASE}/api/donations/receipt/SAP-2026-1001`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(receiptRes.status, 200);
  assert.equal(Buffer.from(await receiptRes.arrayBuffer()).subarray(0, 4).toString("ascii"), "%PDF");
});

test("6. Gallery Magic-Byte Upload Validation, Reports, Users, Settings, and Session Logout", async () => {
  const adminCookie = await loginAs("admin@akkalkotpratishthan.org", "Admin@2026!");

  // Reject fake image file (invalid magic bytes)
  const badFd = new FormData();
  badFd.append("file", new Blob(["not-a-real-image"], { type: "image/png" }), "evil.png");
  badFd.append("folder", "gallery");
  const badUpload = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: badFd,
  });
  assert.equal(badUpload.status, 400);

  // Accept valid minimal 1x1 PNG magic bytes
  const pngBytes = Buffer.from(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
    "hex"
  );
  const goodFd = new FormData();
  goodFd.append("file", new Blob([pngBytes], { type: "image/png" }), "qa-dot.png");
  goodFd.append("category", "MANDIR_DARSHAN");
  goodFd.append("title", "QA Valid PNG");
  const goodUpload = await fetch(`${BASE}/api/admin/gallery`, {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: goodFd,
  });
  assert.equal(goodUpload.status, 201);
  const uploadedItem = ((await goodUpload.json()) as { items: Array<{ id: string; fileUrl: string }> }).items[0];
  await prisma.galleryMedia.delete({ where: { id: uploadedItem.id } });
  const diskFile = path.join(process.cwd(), "public", uploadedItem.fileUrl.replace(/^\//, ""));
  if (fs.existsSync(diskFile)) fs.unlinkSync(diskFile);

  // Reports & Backup
  const repRes = await fetch(`${BASE}/api/admin/reports?months=6`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(repRes.status, 200);
  const repData = (await repRes.json()) as { visitorSeries: unknown[]; topPages: unknown[] };
  assert.ok(repData.visitorSeries.length > 0);
  assert.ok(repData.topPages.length > 0);

  const backupRes = await fetch(`${BASE}/api/admin/settings/backup`, {
    method: "POST",
    headers: { Cookie: adminCookie },
  });
  assert.equal(backupRes.status, 200);
  const backupJson = (await backupRes.json()) as { exportedAt: string; summary: unknown };
  assert.ok(backupJson.exportedAt);

  // Settings never leak encrypted password
  const settingsRes = await fetch(`${BASE}/api/admin/settings`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(settingsRes.status, 200);
  assert.ok(!(await settingsRes.text()).includes("smtpPasswordEncrypted"));

  // Logout revokes session
  const logoutRes = await fetch(`${BASE}/api/auth/logout`, {
    method: "POST",
    headers: { Cookie: adminCookie },
  });
  assert.equal(logoutRes.status, 200);
  const afterLogout = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(afterLogout.status, 401);
});

test("7. CMS propagation, navigation menus, role permissions, reports date range, contact reply, and album/video CRUD", async () => {
  const adminCookie = await loginAs("admin@akkalkotpratishthan.org", "Admin@2026!");

  // 1. Settings Darshan Timings & Seva Content propagate to public pages
  const origSettingsRes = await fetch(`${BASE}/api/admin/settings`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(origSettingsRes.status, 200);
  const origSettings = (await origSettingsRes.json()) as {
    settings: {
      darshanTimings: Array<{ id: string; title: string; marathiTitle: string; timeRange: string; notes: string }>;
      sevaItems: Array<{ slug: string; title: string; marathiTitle: string; shortDesc: string; fullDesc: string; badgeText: string; benefits: string[] }>;
      volunteerRoles: string[];
    };
  };

  const markerTiming = "05:31 AM - 12:01 PM";
  const updatedTimings = origSettings.settings.darshanTimings.map((t, i) =>
    i === 0 ? { ...t, timeRange: markerTiming } : t,
  );
  const updRes = await fetch(`${BASE}/api/admin/settings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ darshanTimings: updatedTimings }),
  });
  assert.equal(updRes.status, 200);

  const darshanHtml = await (await fetch(`${BASE}/darshan-aarti`)).text();
  assert.ok(darshanHtml.includes(markerTiming), "Updated darshan timing must appear on /darshan-aarti");

  // Restore original timings
  await fetch(`${BASE}/api/admin/settings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ darshanTimings: origSettings.settings.darshanTimings }),
  });

  // 2. Navigation Menus CRUD + public homepage propagation
  const menuPost = await fetch(`${BASE}/api/admin/menus`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      label: "QA Prarthana",
      href: "/swami-samarth",
      location: "FOOTER_USEFUL",
      sortOrder: 99,
      isVisible: true,
    }),
  });
  assert.equal(menuPost.status, 201);
  const createdMenu = ((await menuPost.json()) as { menu: { id: string } }).menu;

  const homeHtml = await (await fetch(`${BASE}/`)).text();
  assert.ok(homeHtml.includes("QA Prarthana"), "Custom footer menu should render on /");

  const menuPatch = await fetch(`${BASE}/api/admin/menus`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ id: createdMenu.id, isVisible: false }),
  });
  assert.equal(menuPatch.status, 200);

  const menuDel = await fetch(`${BASE}/api/admin/menus?id=${encodeURIComponent(createdMenu.id)}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  assert.equal(menuDel.status, 200);

  // 3. Role permissions API (read + update non-superadmin + restore)
  const rolesRes = await fetch(`${BASE}/api/admin/roles`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(rolesRes.status, 200);
  const rolesData = (await rolesRes.json()) as {
    roles: Array<{ id: string; name: string; permissionIds: string[] }>;
    permissions: Array<{ id: string }>;
  };
  const editorRole = rolesData.roles.find((r) => r.name !== "SUPER_ADMIN" && r.name !== "DEVOTEE");
  assert.ok(editorRole && rolesData.permissions.length > 0);
  const origPermIds = editorRole.permissionIds;
  const rolePatch = await fetch(`${BASE}/api/admin/roles`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ roleId: editorRole.id, permissionIds: [rolesData.permissions[0].id] }),
  });
  assert.equal(rolePatch.status, 200);
  // Restore
  await fetch(`${BASE}/api/admin/roles`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ roleId: editorRole.id, permissionIds: origPermIds }),
  });

  // 4. Contact Inquiry reply persistence + cleanup
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "QA Contact Tester",
      email: "qa.contact@akkalkotpratishthan.org",
      subject: "QA Seva Inquiry",
      message: "Checking reply flow persistence.",
    }),
  });
  assert.ok(contactRes.status === 200 || contactRes.status === 201);
  const contactList = (await (
    await fetch(`${BASE}/api/admin/contact-messages`, { headers: { Cookie: adminCookie } })
  ).json()) as { messages: Array<{ id: string; email: string }> };
  const targetMsg = contactList.messages.find((m) => m.email === "qa.contact@akkalkotpratishthan.org");
  assert.ok(targetMsg);
  const replyPatch = await fetch(`${BASE}/api/admin/contact-messages`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      id: targetMsg.id,
      status: "REPLIED",
      adminReply: "Shri Swami Samarth. Received with gratitude.",
    }),
  });
  assert.equal(replyPatch.status, 200);
  await prisma.contactMessage.delete({ where: { id: targetMsg.id } });

  // 5. Donations analyticsRange & Reports date-range filtering
  const donAll = await fetch(`${BASE}/api/admin/donations?analyticsRange=all`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(donAll.status, 200);
  const donJson = (await donAll.json()) as { analyticsTotalPaise?: number };
  assert.equal(typeof donJson.analyticsTotalPaise, "number");

  const repRange = await fetch(`${BASE}/api/admin/reports?from=2025-01-01&to=2027-01-01&reportType=DONATIONS`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(repRange.status, 200);
  const repExport = await fetch(
    `${BASE}/api/admin/reports/export?reportType=DONATIONS&format=xlsx&from=2025-01-01&to=2027-01-01`,
    { headers: { Cookie: adminCookie } },
  );
  assert.equal(repExport.status, 200);

  // 6. Gallery Album Edit + Video URL CRUD + Volunteer configurable roles endpoint
  const albumCreate = await fetch(`${BASE}/api/admin/gallery/albums`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ title: "QA Temp Album", category: "UTSAV_EVENTS" }),
  });
  assert.equal(albumCreate.status, 201);
  const albumId = ((await albumCreate.json()) as { album: { id: string } }).album.id;
  const albumPatch = await fetch(`${BASE}/api/admin/gallery/albums`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ id: albumId, title: "QA Edited Album" }),
  });
  assert.equal(albumPatch.status, 200);
  const videoCreate = await fetch(`${BASE}/api/admin/gallery`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      title: "QA Aarti Video",
      mediaType: "VIDEO",
      category: "AARTI_POOJA",
      albumId,
      fileUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    }),
  });
  assert.equal(videoCreate.status, 201);
  const vidItem = ((await videoCreate.json()) as { items: Array<{ id: string }> }).items[0];
  await prisma.galleryMedia.delete({ where: { id: vidItem.id } });
  await prisma.galleryAlbum.delete({ where: { id: albumId } });

  const volRes = await fetch(`${BASE}/api/admin/volunteers?pageSize=1`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(volRes.status, 200);
  const volJson = (await volRes.json()) as { volunteerRoles?: string[] };
  assert.ok(Array.isArray(volJson.volunteerRoles) && volJson.volunteerRoles.length > 0);
});
