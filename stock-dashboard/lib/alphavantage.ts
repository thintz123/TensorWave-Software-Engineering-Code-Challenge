import { StockList } from "@/lib/stocks";

const BASE_URL = "https://www.alphavantage.co/query";

export interface CompanyOverview {
  symbol: string;
  assetType: string;
  name: string;
  description: string;
  exchange: string;
  sector: string;
  industry: string;
  marketCap: string;
}

export interface DailyPrice {
  date: string;
  close: number;
  volume: number;
  percentChange: number | null;
}

const cache = new Map<
  string,
  { overview: CompanyOverview | null; prices: DailyPrice[]; error?: string }
>();

function cleanValue(value: string | undefined | null): string {
  if (!value || value.trim() === "" || value === "None" || value === "-") {
    return "N/A";
  }
  return value;
}

export async function getStockData(symbol: string): Promise<{
  overview: CompanyOverview | null;
  prices: DailyPrice[];
  error?: string;
}> {
  const upperSymbol = symbol.toUpperCase();
  const cached = cache.get(upperSymbol);
  if (cached) {
    return cached;
  }

  const apiKey = process.env.ALPHAVANTAGE_API_KEY;
  if (!apiKey) {
    throw new Error("ALPHAVANTAGE_API_KEY is not set in the environment variables.");
  }

  // Fetch one at a time so we don't hit Alpha Vantage's 1 request/sec limit
  const pricesResponse = await fetch(
    `${BASE_URL}?function=TIME_SERIES_DAILY&symbol=${upperSymbol}&apikey=${apiKey}`,
    { cache: "no-store" }
  );
  const pricesJson = await pricesResponse.json();

  await new Promise((resolve) => setTimeout(resolve, 1200));

  const overviewResponse = await fetch(
    `${BASE_URL}?function=OVERVIEW&symbol=${upperSymbol}&apikey=${apiKey}`,
    { cache: "no-store" }
  );
  const overviewJson = await overviewResponse.json();

  const stock = StockList.find((s) => s.symbol === upperSymbol);

  const overview: CompanyOverview = {
    symbol: cleanValue(overviewJson.Symbol || upperSymbol),
    assetType: cleanValue(overviewJson.AssetType),
    name: cleanValue(overviewJson.Name || stock?.name),
    description: cleanValue(overviewJson.Description),
    exchange: cleanValue(overviewJson.Exchange),
    sector: cleanValue(overviewJson.Sector),
    industry: cleanValue(overviewJson.Industry),
    marketCap: cleanValue(overviewJson.MarketCapitalization),
  };

  const timeSeries = pricesJson["Time Series (Daily)"] || {};
  const sortedDates = Object.keys(timeSeries).sort((a, b) => (a < b ? 1 : -1));

  const prices: DailyPrice[] = sortedDates.map((date, index) => {
    const close = parseFloat(timeSeries[date]["4. close"]);
    const volume = parseInt(timeSeries[date]["5. volume"], 10);

    let percentChange: number | null = null;
    const previousDate = sortedDates[index + 1];
    if (previousDate) {
      const previousClose = parseFloat(timeSeries[previousDate]["4. close"]);
      percentChange = ((close - previousClose) / previousClose) * 100;
    }

    return { date, close, volume, percentChange };
  });

  const error =
    pricesJson.Information ||
    pricesJson.Note ||
    pricesJson["Error Message"] ||
    overviewJson.Information ||
    overviewJson.Note ||
    overviewJson["Error Message"];

  const result = { overview, prices, error };

  if (prices.length > 0 && !error) {
    cache.set(upperSymbol, result);
  }

  return result;
}
