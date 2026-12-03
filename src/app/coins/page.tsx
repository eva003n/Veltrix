import { redirect } from "next/navigation";
import { DEFAULT_COIN_ID } from "@/lib/market";

/** The Coins nav item opens the coin detail screen. */
export default function CoinsPage() {
  redirect(`/coins/${DEFAULT_COIN_ID}`);
}
