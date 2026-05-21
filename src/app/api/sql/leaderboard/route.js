// ═══════════════════════════════════════════════════════════
// /api/sql/leaderboard
// Returns top reporters using complex JOIN + GROUP BY
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { query } from "@/lib/mysql";

export async function GET() {
  try {
    const leaders = await query(`
      SELECT
        u.user_id,
        u.email,
        u.full_name,
        r.role_name,
        d.dept_code,
        d.dept_name,
        COUNT(rep.report_id) AS report_count
      FROM users u
      LEFT JOIN reports rep ON u.user_id = rep.reporter_user_id
      LEFT JOIN roles r ON u.role_id = r.role_id
      LEFT JOIN departments d ON u.dept_id = d.dept_id
      GROUP BY u.user_id, u.email, u.full_name, r.role_name, d.dept_code, d.dept_name
      HAVING COUNT(rep.report_id) > 0
      ORDER BY report_count DESC
      LIMIT 20
    `);
    return NextResponse.json({ success: true, data: leaders });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message, data: [] },
      { status: 500 }
    );
  }
}
