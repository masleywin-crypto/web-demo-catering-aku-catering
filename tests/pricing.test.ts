import assert from "node:assert/strict";
import test from "node:test";
import {
  buildWhatsAppInquiryUrl,
  calculateInquiryEstimate,
  isPastEventDate,
  normalizeIndonesianPhone,
} from "../src/lib/pricing.ts";
import { createInitialSeedData } from "../src/lib/seed-data.ts";

test("normalizeIndonesianPhone converts 08 and +62 numbers correctly", () => {
  assert.equal(normalizeIndonesianPhone("0812-3456-7890").whatsapp, "6281234567890");
  assert.equal(normalizeIndonesianPhone("+62 811 2233 4455").whatsapp, "6281122334455");
  assert.equal(normalizeIndonesianPhone("81299990000").whatsapp, "6281299990000");
});

test("isPastEventDate rejects dates before today and accepts today or future", () => {
  const ref = new Date("2026-12-25T10:00:00+07:00");
  assert.equal(isPastEventDate("2026-12-24", ref), true);
  assert.equal(isPastEventDate("2026-12-25", ref), false);
  assert.equal(isPastEventDate("2027-01-01", ref), false);
  assert.equal(isPastEventDate("not-a-date", ref), true);
});

test("calculateInquiryEstimate recalculates totals from catalog and ignores missing client data", () => {
  const seed = createInitialSeedData();
  const result = calculateInquiryEstimate({
    selections: [
      { refType: "menu", refId: "menu-nasi-liwet", qty: 30 },
      { refType: "menu", refId: "menu-sate-madura", qty: 30 },
    ],
    menuItems: seed.menuItems,
    packages: seed.packages,
    settings: { serviceChargePercent: 10, taxPercent: 11 },
  });

  assert.equal(result.errors.length, 0);
  assert.equal(result.hasUnpricedItems, false);
  assert.equal(result.subtotalEstimate, 30 * 68000 + 30 * 55000);
  assert.equal(result.serviceChargeEstimate, 369000);
  assert.equal(result.taxEstimate, Math.round((3690000 + 369000) * 0.11));
  assert.equal(
    result.estimateTotal,
    3690000 + 369000 + Math.round((3690000 + 369000) * 0.11)
  );
});

test("calculateInquiryEstimate never fabricates numeric total when unpriced item is selected", () => {
  const seed = createInitialSeedData();
  const result = calculateInquiryEstimate({
    selections: [
      { refType: "menu", refId: "menu-nasi-liwet", qty: 30 },
      { refType: "menu", refId: "menu-dessert-table", qty: 1 },
    ],
    menuItems: seed.menuItems,
    packages: seed.packages,
    settings: { serviceChargePercent: 5, taxPercent: 10 },
  });

  assert.equal(result.errors.length, 0);
  assert.equal(result.hasUnpricedItems, true);
  assert.equal(result.subtotalEstimate, null);
  assert.equal(result.estimateTotal, null);
});

test("calculateInquiryEstimate rejects quantities below minimum order", () => {
  const seed = createInitialSeedData();
  const result = calculateInquiryEstimate({
    selections: [{ refType: "menu", refId: "menu-nasi-liwet", qty: 10 }],
    menuItems: seed.menuItems,
    packages: seed.packages,
    settings: { serviceChargePercent: 0, taxPercent: 0 },
  });

  assert.equal(result.errors.length, 1);
  assert.match(result.errors[0], /Minimum order/);
});

test("buildWhatsAppInquiryUrl encodes message and targets normalized number", () => {
  const url = buildWhatsAppInquiryUrl({
    whatsappNumber: "0812-3456-7890",
    brandName: "Aku Catering",
    inquiryId: "INQ-TEST-1",
    customerName: "Nadia",
    eventType: "wedding",
    eventDate: "2027-02-14",
    location: "Jakarta Selatan",
    guestCount: 100,
    items: [{ name: "Nasi Liwet Komplit Royal", qty: 100, unitLabel: "pax", lineTotal: 6800000 }],
    estimateTotal: 6800000,
    hasUnpricedItems: false,
  });

  assert.ok(url.startsWith("https://wa.me/6281234567890?text="));
  const decoded = decodeURIComponent(url.split("?text=")[1]);
  assert.ok(decoded.includes("INQ-TEST-1"));
  assert.ok(decoded.includes("Nasi Liwet Komplit Royal"));
  assert.ok(decoded.includes("Aku Catering"));
});
