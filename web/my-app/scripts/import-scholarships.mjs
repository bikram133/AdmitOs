import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const dataDirectory = path.resolve(process.cwd(), "../../data");
const sourceFiles = ["scholarships.json"];
const batchSize = 100;

function cleanText(value) {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return cleaned && cleaned.toLowerCase() !== "n/a" ? cleaned : null;
}

function parseDate(value) {
  const text = cleanText(value);
  if (!text) return null;

  const isoDate = text.match(/\b((?:19|20|21)\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  const numericDate = text.match(/\b(\d{1,2})[-/](\d{1,2})[-/]((?:19|20|21)\d{2})\b/);
  const dayFirstMonthName = text.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?[\s-]+([A-Za-z]+)[,\s-]+((?:19|20|21)\d{2})\b/i,
  );
  const monthFirst = text.match(
    /\b([A-Za-z]+)[\s-]+(\d{1,2})(?:st|nd|rd|th)?[,]?\s+((?:19|20|21)\d{2})\b/i,
  );

  if (isoDate) {
    return makeIsoDate(Number(isoDate[1]), Number(isoDate[2]), Number(isoDate[3]));
  }
  if (numericDate) {
    return makeIsoDate(Number(numericDate[3]), Number(numericDate[2]), Number(numericDate[1]));
  }

  const namedDate = dayFirstMonthName
    ? {
        day: Number(dayFirstMonthName[1]),
        monthName: dayFirstMonthName[2],
        year: Number(dayFirstMonthName[3]),
      }
    : monthFirst
      ? {
          day: Number(monthFirst[2]),
          monthName: monthFirst[1],
          year: Number(monthFirst[3]),
        }
      : null;
  if (!namedDate) return null;

  const monthTimestamp = Date.parse(`${namedDate.monthName} 1, 2000`);
  if (Number.isNaN(monthTimestamp)) return null;
  return makeIsoDate(
    namedDate.year,
    new Date(monthTimestamp).getUTCMonth() + 1,
    namedDate.day,
  );
}

function makeIsoDate(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date.toISOString().slice(0, 10);
}

function cleanUrl(value) {
  const text = cleanText(value);
  if (!text) return null;

  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function humanizeLocation(value) {
  const location = cleanText(value);
  if (!location) return "Not specified";

  return location
    .replace(/[-_]+/g, " ")
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function makeFingerprint(sourceName, sourceUrl, record) {
  const normalizedUrl = sourceUrl
    ? sourceUrl.toLowerCase().replace(/\/+$/, "")
    : [
        record.name.toLowerCase(),
        record.country.toLowerCase(),
        record.award?.toLowerCase() ?? "",
        record.deadline ?? "",
      ].join("|");
  return createHash("sha256")
    .update(`${sourceName.toLowerCase()}|${normalizedUrl}`)
    .digest("hex");
}

async function loadRecords() {
  const records = new Map();
  const fileCounts = [];
  let duplicateCount = 0;

  for (const fileName of sourceFiles) {
    const filePath = path.join(dataDirectory, fileName);
    const parsed = JSON.parse(await readFile(filePath, "utf8"));
    if (!Array.isArray(parsed.scholarships)) {
      throw new Error(`${fileName} must contain a scholarships array.`);
    }

    fileCounts.push({ fileName, count: parsed.scholarships.length });
    const sourceName = cleanText(parsed.metadata?.source) ?? fileName;
    const sourceUpdatedAt = parseDate(
      parsed.metadata?.scraped_date ?? parsed.metadata?.created_date,
    );

    for (const item of parsed.scholarships) {
      const name = cleanText(item.title);
      if (!name) continue;

      const sourceUrl = cleanUrl(item.url);
      const record = {
        name,
        university_id: null,
        country: humanizeLocation(item.location),
        funding_type: cleanText(item.category) ?? "Unspecified",
        award: cleanText(item.award),
        eligibility: cleanText(item.eligibility),
        deadline: parseDate(item.deadline),
        official_url: null,
        verified_at: null,
        source_name: sourceName,
        source_url: sourceUrl,
        source_status: cleanText(item.status),
        source_updated_at: sourceUpdatedAt,
      };
      record.source_fingerprint = makeFingerprint(sourceName, sourceUrl, record);

      if (records.has(record.source_fingerprint)) duplicateCount += 1;
      records.set(record.source_fingerprint, record);
    }
  }

  return { records: [...records.values()], fileCounts, duplicateCount };
}

async function importRecords(records) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local before importing.",
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (let index = 0; index < records.length; index += batchSize) {
    const batch = records.slice(index, index + batchSize);
    const { error } = await supabase
      .from("scholarships")
      .upsert(batch, { onConflict: "source_fingerprint" });
    if (error) {
      throw new Error(
        `Scholarship import failed at record ${index + 1}: ${error.message}`,
      );
    }
    console.log(`Imported ${Math.min(index + batch.length, records.length)} of ${records.length}.`);
  }
}

const { records, fileCounts, duplicateCount } = await loadRecords();
console.log("Scholarship input files:", fileCounts);
console.log(`Unique records: ${records.length}; duplicate records skipped: ${duplicateCount}.`);
console.log("Imported records remain unverified; source dates and source links are preserved.");

if (process.argv.includes("--dry-run")) {
  console.log("Dry run complete; Supabase was not contacted.");
} else {
  await importRecords(records);
}
