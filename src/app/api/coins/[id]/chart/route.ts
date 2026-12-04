import type { NextRequest } from "next/server";
import { badRequest, dataResponse, errorResponse, getPriceHistory } from "@/lib/coingecko";
import { isCoinId, isRange } from "@/lib/market";

/** GET /api/coins/bitcoin/chart?range=7d → price points for the chart */
export async function GET(request: NextRequest, { params }: RouteContext<"/api/coins/[id]/chart">) {
  const { id } = await params;
  const range = request.nextUrl.searchParams.get("range");
  if (!isCoinId(id)) return badRequest("Unknown coin id.");
  if (!isRange(range)) return badRequest("range must be 24h, 7d or 30d.");

  try {
    return dataResponse(await getPriceHistory(id, range), range === "24h" ? 60 : 300);
  } catch (e) {
    return errorResponse(e);
  }
}
