import { connection } from "next/server";
import { dataResponse, errorResponse, getUsdPkr } from "@/lib/coingecko";

/** GET /api/rate → { rate: PKR per USD, fetchedAt } */
export async function GET() {
  // Render per request (from the shared cache) instead of at build time
  await connection();
  try {
    return dataResponse(await getUsdPkr(), 300);
  } catch (e) {
    return errorResponse(e);
  }
}
