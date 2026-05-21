// ═══════════════════════════════════════════════════════════
// /api/sql/vehicles
// Query registered vehicles — useful for owner lookup
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { query } from "@/lib/mysql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const plate = searchParams.get("plate");

    if (plate) {
      // Look up specific vehicle
      const vehicles = await query(`
        SELECT
          v.vehicle_id, v.plate_number, v.vehicle_type, v.make_model, v.color,
          v.is_permit_valid,
          u.full_name AS owner_name,
          u.email AS owner_email,
          d.dept_code, d.dept_name
        FROM vehicles v
        LEFT JOIN users u ON v.owner_user_id = u.user_id
        LEFT JOIN departments d ON u.dept_id = d.dept_id
        WHERE v.plate_number = ?
        LIMIT 1
      `, [plate.toUpperCase()]);

      return NextResponse.json({ success: true, data: vehicles[0] || null });
    }

    // List all vehicles
    const vehicles = await query(`
      SELECT v.vehicle_id, v.plate_number, v.vehicle_type, v.make_model,
             v.color, v.is_permit_valid, u.full_name AS owner_name
      FROM vehicles v
      LEFT JOIN users u ON v.owner_user_id = u.user_id
      ORDER BY v.registered_at DESC
      LIMIT 100
    `);
    return NextResponse.json({ success: true, data: vehicles });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
