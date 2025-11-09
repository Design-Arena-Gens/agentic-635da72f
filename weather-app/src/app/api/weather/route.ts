import { NextResponse } from "next/server";
import { fetchWeather } from "@/lib/weather";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") ?? "";

  try {
    const weather = await fetchWeather(query || "Przedwojów");
    return NextResponse.json(weather);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Nieznany błąd serwera.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

