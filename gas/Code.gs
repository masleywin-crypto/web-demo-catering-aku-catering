/**
 * =====================================================================
 * AKU CATERING — GOOGLE APPS SCRIPT BACKEND (PRODUCTION TEMPLATE)
 * Sesuai arsitektur PRD: Google Sheets + Apps Script + Shared Secret
 * =====================================================================
 *
 * Cara Setup:
 * 1. Buat Google Spreadsheet baru.
 * 2. Buka Extensions -> Apps Script, tempel isi file ini ke Code.gs.
 * 3. Buka Project Settings -> Script Properties, tambahkan:
 *    - GAS_SHARED_SECRET = <string acak minimal 32 karakter, sama dengan .env server>
 * 4. Jalankan fungsi setupSheets() satu kali dari editor Apps Script.
 * 5. Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Salin URL Web App ke GAS_WEB_APP_URL di environment server Next.js.
 *
 * KEAMANAN:
 * - Browser TIDAK PERNAH memanggil Web App ini secara langsung.
 * - Setiap POST diverifikasi dengan GAS_SHARED_SECRET dari Script Properties.
 * - Penulisan dilindungi LockService agar tidak terjadi tabrakan baris.
 */

const SHEET_SCHEMAS = {
  Settings: ["key", "value", "type", "is_public"],
  Categories: ["id", "slug", "name", "description", "sort_order", "is_active"],
  MenuItems: [
    "id", "slug", "name", "category_id", "description", "price", "price_unit",
    "minimum_qty", "availability", "image_path", "image_alt", "tags_json",
    "service_types_json", "serving_notes", "is_featured", "is_active", "sort_order"
  ],
  Packages: [
    "id", "slug", "name", "service_type", "description", "price", "price_unit",
    "min_guests", "included_services_json", "limitations", "image_path",
    "image_alt", "is_featured", "is_active", "sort_order"
  ],
  PackageItems: ["id", "package_id", "menu_item_id", "quantity", "label_override", "is_optional"],
  ServiceAreas: ["id", "region", "delivery_fee", "min_order", "conditions", "is_active"],
  Gallery: ["id", "title", "category", "caption", "description", "image_path", "image_alt", "sort_order", "is_published"],
  Testimonials: ["id", "display_name", "event_type", "review_text", "rating", "source", "permission_confirmed", "is_published", "is_demo_data"],
  FAQs: ["id", "question", "answer", "category", "sort_order", "is_published"],
  Inquiries: [
    "id", "customer_name", "phone", "email", "event_type", "event_date",
    "location", "guest_count", "notes", "status", "internal_notes",
    "subtotal_estimate", "service_charge_estimate", "tax_estimate",
    "estimate_total", "has_unpriced_items", "delivery_fee_status",
    "source_page", "created_at", "updated_at"
  ],
  InquiryItems: [
    "id", "inquiry_id", "ref_type", "ref_id", "ref_name_snapshot",
    "qty", "unit_price_snapshot", "price_unit_snapshot", "line_total"
  ],
};

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    const headers = SHEET_SCHEMAS[name];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
  });
}

function jsonOut(success, message, data, errorCode) {
  return ContentService.createTextOutput(
    JSON.stringify({
      success: success,
      message: message,
      data: data === undefined ? null : data,
      errorCode: errorCode || null,
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    const expectedSecret = PropertiesService.getScriptProperties().getProperty("GAS_SHARED_SECRET");
    if (!expectedSecret || body.secret !== expectedSecret) {
      return jsonOut(false, "Unauthorized Apps Script request", null, "UNAUTHORIZED");
    }

    lock.waitLock(15000);
    const action = body.action;
    const payload = body.payload || {};

    switch (action) {
      case "get_all":
        return jsonOut(true, "OK", readAllEntities());
      case "save_settings":
        return handleSaveSettings(payload.settings);
      case "create_inquiry":
        return handleCreateInquiry(payload.inquiry);
      case "update_inquiry":
        return handleUpdateInquiry(payload.id, payload.patch);
      case "upsert_menu":
        return upsertById("MenuItems", serializeMenu(payload.menuItem), [
          "id", "slug", "name", "categoryId", "description", "price", "priceUnit",
          "minimumQty", "availability", "imagePath", "imageAlt", "tagsJson",
          "serviceTypesJson", "servingNotes", "isFeatured", "isActive", "sortOrder"
        ]);
      case "delete_menu":
        return deleteMenuWithRelations(payload.id);
      case "upsert_package":
        return handleUpsertPackage(payload.pkg, payload.items || []);
      case "delete_package":
        return deletePackageWithRelations(payload.id);
      case "upsert_category":
        return upsertById("Categories", payload.category, [
          "id", "slug", "name", "description", "sortOrder", "isActive"
        ]);
      case "delete_category":
        return deleteById("Categories", payload.id);
      case "upsert_service_area":
        return upsertById("ServiceAreas", payload.area, [
          "id", "region", "deliveryFee", "minOrder", "conditions", "isActive"
        ]);
      case "delete_service_area":
        return deleteById("ServiceAreas", payload.id);
      case "upsert_gallery":
        return upsertById("Gallery", payload.item, [
          "id", "title", "category", "caption", "description", "imagePath", "imageAlt", "sortOrder", "isPublished"
        ]);
      case "delete_gallery":
        return deleteById("Gallery", payload.id);
      case "upsert_testimonial":
        return upsertById("Testimonials", payload.item, [
          "id", "displayName", "eventType", "reviewText", "rating", "source", "permissionConfirmed", "isPublished", "isDemoData"
        ]);
      case "delete_testimonial":
        return deleteById("Testimonials", payload.id);
      case "upsert_faq":
        return upsertById("FAQs", payload.item, [
          "id", "question", "answer", "category", "sortOrder", "isPublished"
        ]);
      case "delete_faq":
        return deleteById("FAQs", payload.id);
      default:
        return jsonOut(false, "Aksi GAS belum didukung: " + action, null, "UNSUPPORTED_ACTION");
    }
  } catch (err) {
    return jsonOut(false, String(err && err.message ? err.message : err), null, "GAS_ERROR");
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

function upsertById(sheetName, obj, fieldOrder) {
  if (!obj || !obj.id) return jsonOut(false, "ID wajib diisi", null, "INVALID_PAYLOAD");
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const values = sheet.getDataRange().getValues();
  const rowData = fieldOrder.map(function (k) {
    const val = obj[k];
    return val === null || val === undefined ? "" : val;
  });
  for (var r = 1; r < values.length; r++) {
    if (String(values[r][0]) === String(obj.id)) {
      sheet.getRange(r + 1, 1, 1, rowData.length).setValues([rowData]);
      return jsonOut(true, "Diperbarui", obj);
    }
  }
  sheet.appendRow(rowData);
  return jsonOut(true, "Ditambahkan", obj);
}

function deleteById(sheetName, id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const values = sheet.getDataRange().getValues();
  for (var r = 1; r < values.length; r++) {
    if (String(values[r][0]) === String(id)) {
      sheet.deleteRow(r + 1);
      return jsonOut(true, "Dihapus", { deleted: true });
    }
  }
  return jsonOut(false, "Data tidak ditemukan", { deleted: false }, "NOT_FOUND");
}

function readSheetObjects(name) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  return values.slice(1).map(function (row) {
    const obj = {};
    headers.forEach(function (h, i) { obj[h] = row[i]; });
    return obj;
  });
}

function handleCreateInquiry(inquiry) {
  if (!inquiry || !inquiry.id) {
    return jsonOut(false, "Data inquiry tidak valid", null, "INVALID_PAYLOAD");
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const inqSheet = ss.getSheetByName("Inquiries");
  const itemSheet = ss.getSheetByName("InquiryItems");

  inqSheet.appendRow([
    inquiry.id, inquiry.customerName, inquiry.phone, inquiry.email || "",
    inquiry.eventType, inquiry.eventDate, inquiry.location, inquiry.guestCount,
    inquiry.notes || "", "NEW", inquiry.internalNotes || "",
    inquiry.subtotalEstimate === null ? "" : inquiry.subtotalEstimate,
    inquiry.serviceChargeEstimate === null ? "" : inquiry.serviceChargeEstimate,
    inquiry.taxEstimate === null ? "" : inquiry.taxEstimate,
    inquiry.estimateTotal === null ? "" : inquiry.estimateTotal,
    Boolean(inquiry.hasUnpricedItems),
    inquiry.deliveryFeeStatus || "to_be_confirmed",
    inquiry.sourcePage || "", inquiry.createdAt, inquiry.updatedAt,
  ]);

  (inquiry.items || []).forEach(function (it) {
    itemSheet.appendRow([
      it.id, inquiry.id, it.refType, it.refId, it.refNameSnapshot,
      it.qty, it.unitPriceSnapshot === null ? "" : it.unitPriceSnapshot,
      it.priceUnitSnapshot, it.lineTotal === null ? "" : it.lineTotal,
    ]);
  });

  return jsonOut(true, "Inquiry berhasil disimpan", inquiry);
}

function handleUpdateInquiry(id, patch) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Inquiries");
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idCol = headers.indexOf("id");
  const statusCol = headers.indexOf("status");
  const notesCol = headers.indexOf("internal_notes");
  const updatedCol = headers.indexOf("updated_at");

  for (var r = 1; r < values.length; r++) {
    if (String(values[r][idCol]) === String(id)) {
      if (patch.status !== undefined) sheet.getRange(r + 1, statusCol + 1).setValue(patch.status);
      if (patch.internalNotes !== undefined) sheet.getRange(r + 1, notesCol + 1).setValue(patch.internalNotes);
      sheet.getRange(r + 1, updatedCol + 1).setValue(new Date().toISOString());
      return jsonOut(true, "Inquiry diperbarui", { id: id, patch: patch });
    }
  }
  return jsonOut(false, "Inquiry tidak ditemukan", null, "NOT_FOUND");
}

function readAllEntities() {
  return {
    settingsRaw: readSheetObjects("Settings"),
    categories: readSheetObjects("Categories"),
    menuItems: readSheetObjects("MenuItems"),
    packages: readSheetObjects("Packages"),
    packageItems: readSheetObjects("PackageItems"),
    serviceAreas: readSheetObjects("ServiceAreas"),
    gallery: readSheetObjects("Gallery"),
    testimonials: readSheetObjects("Testimonials"),
    faqs: readSheetObjects("FAQs"),
    inquiries: readSheetObjects("Inquiries"),
    inquiryItems: readSheetObjects("InquiryItems"),
  };
}

function handleSaveSettings(settingsObj) {
  if (!settingsObj || typeof settingsObj !== "object") {
    return jsonOut(false, "Payload settings tidak valid", null, "INVALID_PAYLOAD");
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Settings");
  const rows = Object.keys(settingsObj).map(function (key) {
    const val = settingsObj[key];
    const type = typeof val === "object" ? "json" : typeof val;
    const serialized = type === "json" ? JSON.stringify(val) : String(val);
    return [key, serialized, type, true];
  });
  sheet.clearContents();
  sheet.getRange(1, 1, 1, SHEET_SCHEMAS.Settings.length).setValues([SHEET_SCHEMAS.Settings]);
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, SHEET_SCHEMAS.Settings.length).setValues(rows);
  }
  return jsonOut(true, "Settings berhasil disimpan", settingsObj);
}

function serializeMenu(menu) {
  return {
    id: menu.id,
    slug: menu.slug,
    name: menu.name,
    categoryId: menu.categoryId,
    description: menu.description,
    price: menu.price,
    priceUnit: menu.priceUnit,
    minimumQty: menu.minimumQty,
    availability: menu.availability,
    imagePath: menu.imagePath,
    imageAlt: menu.imageAlt,
    tagsJson: JSON.stringify(menu.tags || []),
    serviceTypesJson: JSON.stringify(menu.serviceTypes || []),
    servingNotes: menu.servingNotes || "",
    isFeatured: Boolean(menu.isFeatured),
    isActive: Boolean(menu.isActive),
    sortOrder: menu.sortOrder || 1,
  };
}

function deleteMenuWithRelations(menuId) {
  deleteById("MenuItems", menuId);
  deleteRowsByColumnMatch("PackageItems", 2, menuId);
  return jsonOut(true, "Menu dihapus", { deleted: true });
}

function handleUpsertPackage(pkg, items) {
  if (!pkg || !pkg.id) return jsonOut(false, "Data paket tidak valid", null, "INVALID_PAYLOAD");
  upsertById("Packages", {
    id: pkg.id,
    slug: pkg.slug,
    name: pkg.name,
    serviceType: pkg.serviceType,
    description: pkg.description,
    price: pkg.price,
    priceUnit: pkg.priceUnit,
    minGuests: pkg.minGuests,
    includedServicesJson: JSON.stringify(pkg.includedServices || []),
    limitations: pkg.limitations || "",
    imagePath: pkg.imagePath,
    imageAlt: pkg.imageAlt,
    isFeatured: Boolean(pkg.isFeatured),
    isActive: Boolean(pkg.isActive),
    sortOrder: pkg.sortOrder || 1,
  }, [
    "id", "slug", "name", "serviceType", "description", "price", "priceUnit",
    "minGuests", "includedServicesJson", "limitations", "imagePath",
    "imageAlt", "isFeatured", "isActive", "sortOrder"
  ]);
  deleteRowsByColumnMatch("PackageItems", 1, pkg.id);
  const piSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("PackageItems");
  (items || []).forEach(function (pi) {
    piSheet.appendRow([pi.id, pkg.id, pi.menuItemId, pi.quantity || 1, pi.labelOverride || "", Boolean(pi.isOptional)]);
  });
  return jsonOut(true, "Paket disimpan", pkg);
}

function deletePackageWithRelations(pkgId) {
  deleteById("Packages", pkgId);
  deleteRowsByColumnMatch("PackageItems", 1, pkgId);
  return jsonOut(true, "Paket dihapus", { deleted: true });
}

function deleteRowsByColumnMatch(sheetName, colIdx, matchValue) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) return;
  const values = sheet.getDataRange().getValues();
  for (var r = values.length - 1; r >= 1; r--) {
    if (String(values[r][colIdx]) === String(matchValue)) {
      sheet.deleteRow(r + 1);
    }
  }
}
