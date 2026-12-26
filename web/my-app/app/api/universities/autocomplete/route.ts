import { getCurrentUser } from "@/lib/supabase/auth";

type CollegeAICollege = {
  id: string;
  unitId: number | string;
  name: string;
  city?: string;
  state?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCollege(value: unknown): value is CollegeAICollege {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    (typeof value.unitId === "number" || typeof value.unitId === "string") &&
    typeof value.name === "string" &&
    (value.city === undefined || typeof value.city === "string") &&
    (value.state === undefined || typeof value.state === "string")
  );
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const query = new URL(request.url).searchParams.get("query")?.trim() ?? "";
  if (query.length < 2 || query.length > 100) {
    return Response.json(
      { error: "Search query must be between 2 and 100 characters." },
      { status: 400 },
    );
  }

  const apiKey = process.env.COLLEGEAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "CollegeAI is not configured. Set COLLEGEAI_API_KEY in .env.local." },
      { status: 503 },
    );
  }

  const url = new URL("https://api.collegeai.com/v1/api/autocomplete/colleges");
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("query", query);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const payload: unknown = await response.json();

    if (!response.ok) {
      console.error(`CollegeAI autocomplete failed with status ${response.status}.`);
      return Response.json(
        { error: "CollegeAI search failed. Check the API key and try again." },
        { status: 502 },
      );
    }

    if (
      !isRecord(payload) ||
      payload.success !== true ||
      !Array.isArray(payload.collegeList)
    ) {
      console.error("CollegeAI autocomplete returned an invalid response.");
      return Response.json(
        { error: "CollegeAI returned an unexpected response." },
        { status: 502 },
      );
    }

    const colleges = payload.collegeList.filter(isCollege);
    if (colleges.length !== payload.collegeList.length) {
      console.error("CollegeAI autocomplete response contained invalid college records.");
    }

    return Response.json({ colleges });
  } catch {
    console.error("Unable to reach CollegeAI autocomplete.");
    return Response.json(
      { error: "Unable to reach CollegeAI. Please try again." },
      { status: 502 },
    );
  }
}
