import type { NextRequest } from "next/server";
import { badRequest, dataResponse, errorResponse, getCoinsByIds, getTopCoins } from "@/lib/coingecko";
import { isCoinId } from "@/lib/market";

/**
 * GET /api/markets           → top coins by market cap
 * GET /api/markets?ids=a,b   → those coins (unknown ids are left out)
 */
export async function GET(request: NextRequest) {
  const idsParam = request.nextUrl.searchParams.get("ids");
  try {
    if (idsParam == null) return dataResponse(await getTopCoins(), 30);

    // Sorted and de-duplicated so equal requests share one cache entry
    const ids = [...new Set(idsParam.split(",").filter(Boolean))].sort();
    if (ids.length === 0 || ids.length > 100 || !ids.every(isCoinId)) {
      return badRequest("ids must be 1–100 comma-separated CoinGecko ids.");
    }
    return dataResponse(await getCoinsByIds(ids), 30);
  } catch (e) {
    return errorResponse(e);
  }
}
