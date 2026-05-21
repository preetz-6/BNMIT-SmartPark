// ═══════════════════════════════════════════════════════════
// /api/sql/stats?type=summary|zones|daily
// Aggregated SQL queries demonstrating JOINs, GROUP BY, views
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { query } from "@/lib/mysql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "summary";

    let data;

    if (type === "summary") {
      // Aggregate counts
      const [totals] = await query(`
        SELECT
          (SELECT COUNT(*) FROM users) AS total_users,
          (SELECT COUNT(*) FROM reports) AS total_reports,
          (SELECT COUNT(*) FROM reports WHERE status = 'pending') AS pending_reports,
          (SELECT COUNT(*) FROM reports WHERE status = 'resolved') AS resolved_reports,
          (SELECT COUNT(*) FROM vehicles) AS total_vehicles,
          (SELECT COUNT(*) FROM parking_zones WHERE is_active = TRUE) AS total_zones,
          (SELECT COUNT(*) FROM departments) AS total_departments
      `);
      data = totals;
    } else if (type === "zones") {
      // Zone-wise stats from view
      data = await query("SELECT * FROM vw_zone_stats");
    } else if (type === "daily") {
      // Daily summary
      data = await query("SELECT * FROM vw_daily_report_summary LIMIT 30");
    } else if (type === "top-reasons") {
      // Most common reasons
      data = await query(`
        SELECT rr.reason_label, COUNT(r.report_id) AS count
        FROM reports r
        JOIN report_reasons rr ON r.reason_id = rr.reason_id
        GROUP BY rr.reason_id
        ORDER BY count DESC
      `);
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid type. Use: summary, zones, daily, top-reasons" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
