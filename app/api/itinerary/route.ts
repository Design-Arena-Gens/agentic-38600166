import { NextResponse } from "next/server";
import { planItinerary } from "@/lib/itinerary";
import type { ItineraryRequest } from "@/lib/itinerary";

const sanitizeNumber = (value: unknown, fallback: number) => {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string"
      ? parseFloat(value)
      : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<ItineraryRequest>;

    const hours = sanitizeNumber(payload.hours, 2);
    const budget = sanitizeNumber(payload.budget, 20);
    const groupSize = Math.max(
      1,
      Math.floor(sanitizeNumber(payload.groupSize, 1))
    );
    const vibe =
      payload.vibe === "chill" ||
      payload.vibe === "energetic" ||
      payload.vibe === "curious"
        ? payload.vibe
        : "mixed";

    const plan = planItinerary({
      city: payload.city ?? "",
      hours,
      budget,
      groupSize,
      vibe
    });

    return NextResponse.json(plan);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate itinerary right now."
      },
      { status: 400 }
    );
  }
}
