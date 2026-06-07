import { NextRequest, NextResponse } from "next/server";
import elastic from "@/lib/elastic";
import { requireAuth } from "@/lib/middleware";

const VEHICLES_INDEX = "vehicles";

export async function GET(request: NextRequest) {
  const auth = requireAuth(request);
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    const status = searchParams.get("status");
    const vehicleType = searchParams.get("vehicleType");
    const from = parseInt(searchParams.get("from") || "0", 10);
    const size = parseInt(searchParams.get("size") || "10", 10);

    if (!q || !q.trim()) {
      return NextResponse.json(
        { success: false, error: "Search query (q) is required" },
        { status: 400 }
      );
    }

    const filters: object[] = [];
    if (status && (status === "PARKED" || status === "LEFT")) {
      filters.push({ term: { status } });
    }
    if (vehicleType && ["BIKE", "CAR", "TRUCK"].includes(vehicleType)) {
      filters.push({ term: { vehicleType } });
    }

    const must: object[] = [
      {
        multi_match: {
          query: q,
          fields: ["vehicleNo", "vehicleType", "assistantName", "status"],
          type: "best_fields",
          fuzziness: "AUTO",
        },
      },
    ];

    const query =
      filters.length > 0
        ? { bool: { must, filter: filters } }
        : { bool: { must } };

    const response = await elastic.search({
      index: VEHICLES_INDEX,
      from,
      size,
      query,
    });

    const hits = response.hits.hits;
    const total =
      typeof response.hits.total === "number"
        ? response.hits.total
        : response.hits.total?.value || 0;

    const results = hits.map((hit) => {
      const source = hit._source as Record<string, unknown>;
      return {
        vehicleNo: source.vehicleNo,
        vehicleType: source.vehicleType,
        status: source.status,
        entryTime: source.entryTime,
        exitTime: source.exitTime ?? null,
        billAmount: source.billAmount ?? null,
        assistantName: source.assistantName,
      };
    });

    return NextResponse.json({
      success: true,
      data: { total, results },
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          "Search failed. Ensure Elasticsearch is running and data is synced.",
      },
      { status: 500 }
    );
  }
}
