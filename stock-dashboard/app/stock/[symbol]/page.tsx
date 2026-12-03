import Link from "next/link";
import { getStockData } from "@/lib/alphavantage";

function formatMarketCap(cap: string) {
  if (cap === "N/A") return "N/A";
  const num = Number(cap);
  if (isNaN(num)) return cap;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(num);
}

export default async function StockDetailsPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  const upperSymbol = symbol.toUpperCase();
  const { overview, prices, error } = await getStockData(upperSymbol);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <p className="mb-4">
        <Link href="/" className="underline">
          &larr; Back to stocks
        </Link>
      </p>

      {error && (
        <div className="mb-6 border border-blue-500 p-4 text-sm">
          {error}
        </div>
      )}

      {overview && (
        <section className="mb-6 border border-blue-500 p-4">
          <h1 className="text-2xl font-bold">
            {overview.name} ({overview.symbol})
          </h1>
          <p className="mt-2 text-sm text-gray-700">{overview.description}</p>

          <ul className="mt-4 space-y-1 text-sm">
            <li>
              <strong>Asset Type:</strong> {overview.assetType}
            </li>
            <li>
              <strong>Exchange:</strong> {overview.exchange}
            </li>
            <li>
              <strong>Sector:</strong> {overview.sector}
            </li>
            <li>
              <strong>Industry:</strong> {overview.industry}
            </li>
            <li>
              <strong>Market Cap:</strong> {formatMarketCap(overview.marketCap)}
            </li>
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-xl font-bold text-blue-500">Historical Daily Prices</h2>
        {prices.length === 0 ? (
          <p className="border border-blue-500 p-4 text-sm text-gray-700">
            No price data available.
          </p>
        ) : (
          <table className="w-full border-collapse border border-gray-300 text-left text-sm">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-blue-500 p-2">Date</th>
                <th className="border border-blue-500 p-2">Close Price</th>
                <th className="border border-blue-500 p-2">Volume</th>
                <th className="border border-blue-500 p-2">Change (%)</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((day) => (
                <tr key={day.date}>
                  <td className="border border-blue-500 p-2">{day.date}</td>
                  <td className="border border-blue-500 p-2">
                    ${day.close.toFixed(2)}
                  </td>
                  <td className="border border-blue-500 p-2">
                    {day.volume.toLocaleString()}
                  </td>
                  <td className="border border-blue-500 p-2">
                    {day.percentChange === null
                      ? "N/A"
                      : `${day.percentChange >= 0 ? "+" : ""}${day.percentChange.toFixed(2)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
