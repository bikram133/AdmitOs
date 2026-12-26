export function GET() {
  return Response.json(
    {
      status: "ok",
      service: "admitos",
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
