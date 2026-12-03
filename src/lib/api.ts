import Coingecko from "@coingecko/coingecko-typescript";

export const api = new Coingecko({
  demoAPIKey: process.env.COINGECKO_API_key,
  environment: "demo",
});

api.coins.markets.get({
    vs_currency: "usd"
})