import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const dataFile = path.resolve(
  process.cwd(),
  "../../data/qs_top_100_universities_2027_admissions_starter.csv",
);
const batchSize = 50;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error("The universities CSV has an unclosed quoted field.");
  if (field.length || row.length) {
    row.push(field);
    if (row.some((value) => value.trim())) rows.push(row);
  }

  return rows;
}

function parseDate(value, rowNumber) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Invalid application deadline on CSV row ${rowNumber}: ${value}`);
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`Invalid application deadline on CSV row ${rowNumber}: ${value}`);
  }
  return value;
}

async function loadUniversities() {
  const text = (await readFile(dataFile, "utf8")).replace(/^\uFEFF/, "");
  const [header, ...rows] = parseCsv(text);
  if (!header) throw new Error("The universities CSV is empty.");

  const column = new Map(header.map((name, index) => [name.trim(), index]));
  const requiredColumns = [
    "qs_world_rank_2027",
    "university",
    "country_or_territory",
    "city",
    "entry_cycle",
    "application_deadline",
    "deadline_type",
    "deadline_status",
    "application_route",
    "official_university_website",
    "official_admissions_or_deadline_source",
    "verification_notes",
    "last_checked",
  ];
  const missingColumns = requiredColumns.filter((name) => !column.has(name));
  if (missingColumns.length) {
    throw new Error(`Universities CSV is missing columns: ${missingColumns.join(", ")}`);
  }

  return rows.map((values, index) => {
    const rowNumber = index + 2;
    const get = (name) => values[column.get(name)]?.trim() ?? "";
    const name = get("university");
    const country = get("country_or_territory");
    const city = get("city");
    const website = get("official_university_website");
    const rank = Number(get("qs_world_rank_2027"));

    if (!name || !country || !city || !website || !Number.isInteger(rank)) {
      throw new Error(`University data is incomplete or invalid on CSV row ${rowNumber}.`);
    }

    let safeWebsite;
    let safeAdmissionsSource;
    try {
      safeWebsite = new URL(website);
      safeAdmissionsSource = new URL(get("official_admissions_or_deadline_source"));
    } catch {
      throw new Error(`Invalid official URL on CSV row ${rowNumber}.`);
    }
    if (
      !["http:", "https:"].includes(safeWebsite.protocol) ||
      !["http:", "https:"].includes(safeAdmissionsSource.protocol)
    ) {
      throw new Error(`Invalid official URL protocol on CSV row ${rowNumber}.`);
    }

    return {
      name,
      country,
      city,
      website: safeWebsite.toString(),
      application_deadline: parseDate(get("application_deadline"), rowNumber),
      qs_world_rank: rank,
      entry_cycle: get("entry_cycle") || null,
      deadline_type: get("deadline_type") || null,
      deadline_status: get("deadline_status") || null,
      application_route: get("application_route") || null,
      admissions_source_url: safeAdmissionsSource.toString(),
      verification_notes: get("verification_notes") || null,
      last_checked: parseDate(get("last_checked"), rowNumber),
    };
  });
}

async function importUniversities(universities) {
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
  const { data: existing, error: lookupError } = await supabase
    .from("universities")
    .select("id, name, country, application_deadline")
    .in("name", universities.map((university) => university.name));

  if (lookupError) {
    throw new Error(`Unable to find existing universities: ${lookupError.message}`);
  }

  const existingByKey = new Map(
    (existing ?? []).map((university) => [
      `${university.name.trim().toLowerCase()}|${university.country.trim().toLowerCase()}`,
      university,
    ]),
  );
  const newUniversities = [];
  let updatedCount = 0;

  for (const university of universities) {
    const key = `${university.name.toLowerCase()}|${university.country.toLowerCase()}`;
    const match = existingByKey.get(key);
    if (!match) {
      newUniversities.push(university);
      continue;
    }

    const { application_deadline, ...metadata } = university;
    const { error } = await supabase
      .from("universities")
      .update({
        ...metadata,
        application_deadline: application_deadline ?? match.application_deadline,
      })
      .eq("id", match.id);
    if (error) {
      throw new Error(`Unable to update ${university.name}: ${error.message}`);
    }
    updatedCount += 1;
  }

  for (let index = 0; index < newUniversities.length; index += batchSize) {
    const batch = newUniversities.slice(index, index + batchSize);
    const { error } = await supabase.from("universities").insert(batch);
    if (error) {
      throw new Error(
        `Unable to import universities starting at row ${index + 2}: ${error.message}`,
      );
    }
  }

  console.log(
    `University import complete: ${newUniversities.length} inserted, ${updatedCount} updated.`,
  );
}

const universities = await loadUniversities();
console.log(`Validated ${universities.length} university records from ${path.basename(dataFile)}.`);

if (process.argv.includes("--dry-run")) {
  console.log("Dry run complete; Supabase was not contacted.");
} else {
  await importUniversities(universities);
}
