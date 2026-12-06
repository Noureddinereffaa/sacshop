import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/adminAuth";

function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/['"]/g, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim().replace(/['"]/g, "");
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const sb = getAdminSupabase();
  if (!sb) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const activeStatuses = ["confirmed", "processing", "shipped", "delivered"];

  // Count rows server-side (head requests) instead of fetching full tables:
  // select("*") on a growing orders table eventually exhausts server memory.
  const countOf = async (
    query: PromiseLike<{ count: number | null; error: { message: string; code?: string } | null }>
  ): Promise<number> => {
    const { count, error } = await query;
    if (error) {
      console.error("[Admin Stats] count error:", error.message, error.code);
      return 0;
    }
    return count || 0;
  };

  const [totalOrders, newOrders, deliveredOrders, cancelledOrders, activePricesRes, totalProducts, totalCustomers, vipCustomers, recentRes] = await Promise.all([
    countOf(sb.from("orders").select("id", { count: "exact", head: true })),
    countOf(sb.from("orders").select("id", { count: "exact", head: true }).eq("status", "new")),
    countOf(sb.from("orders").select("id", { count: "exact", head: true }).eq("status", "delivered")),
    countOf(sb.from("orders").select("id", { count: "exact", head: true }).eq("status", "cancelled")),
    // Only the price column — never the full rows
    sb.from("orders").select("total_price").in("status", activeStatuses),
    countOf(sb.from("products").select("id", { count: "exact", head: true }).eq("is_published", true)),
    countOf(sb.from("customers").select("id", { count: "exact", head: true })),
    countOf(sb.from("customers").select("id", { count: "exact", head: true }).eq("is_vip", true)),
    sb.from("orders")
      .select("id, order_number, customer_name, customer_phone, total_price, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  if (recentRes.error) {
    console.error("[Admin Stats] recent orders error:", recentRes.error.message, recentRes.error.code);
  }

  const totalRevenue = (activePricesRes.data || []).reduce(
    (a: number, o: { total_price: number | null }) => a + (o.total_price || 0),
    0
  );

  return NextResponse.json({
    stats: {
      totalOrders,
      newOrders,
      deliveredOrders,
      cancelledOrders,
      totalRevenue,
      totalProducts,
      totalCustomers,
      vipCustomers,
    },
    recentOrders: recentRes.data || [],
  });
}
