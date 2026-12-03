import Link from "next/link";
import { StockList } from "@/lib/stocks";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-2 text-2xl font-bold text-blue-500">Stock Dashboard</h1>
      <p className="mb-6 text-gray-600">
        Click a stock to see company details and historical prices.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {StockList.map((stock) => (
          <Link
            key={stock.symbol}
            href={`/stock/${stock.symbol}`}
            className="block border border-blue-500 p-4 hover:bg-gray-100"
          >
            <div className="font-bold">{stock.symbol}</div>
            <div className="text-sm text-gray-600">{stock.name}</div>
          </Link>
        ))}
      </div>
    </main>
  );
}
