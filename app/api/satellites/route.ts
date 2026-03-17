import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const id = searchParams.get("id");
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const alt = searchParams.get("alt");
  const seconds = searchParams.get("seconds");

  const apiKey = process.env.N2YO_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing N2YO API key." },
      { status: 500 }
    );
  }

  const url = `https://api.n2yo.com/rest/v1/satellite/positions/${id}/${lat}/${lng}/${alt}/${seconds}/&apiKey=${apiKey}`;

  try {
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch satellite data." },
      { status: 500 }
    );
  }
}