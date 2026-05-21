// ═══════════════════════════════════════════════════════════
// /api/sql/reports
//   GET   → Fetch all reports with joined details (from vw_reports_full)
//   POST  → Create new report (called when Firestore report is created)
//   PATCH → Update report status (called when security resolves)
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { query } from "@/lib/mysql";

export async function GET() {
  try {
    const reports = await query(`
      SELECT * FROM vw_reports_full
      ORDER BY reported_at DESC
      LIMIT 200
    `);
    return NextResponse.json({ success: true, data: reports });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      firestore_id, reported_plate, reporter_firebase_uid,
      reason_code, zone_code, note,
    } = body;

    if (!firestore_id || !reported_plate || !reporter_firebase_uid || !reason_code || !zone_code) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Resolve foreign keys
    const [user] = await query("SELECT user_id FROM users WHERE firebase_uid = ?", [reporter_firebase_uid]);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Reporter not found in users table" },
        { status: 404 }
      );
    }

    const [reason] = await query("SELECT reason_id FROM report_reasons WHERE reason_code = ?", [reason_code]);
    if (!reason) {
      return NextResponse.json(
        { success: false, error: "Invalid reason" },
        { status: 400 }
      );
    }

    const [zone] = await query("SELECT zone_id FROM parking_zones WHERE zone_code = ?", [zone_code]);
    if (!zone) {
      return NextResponse.json(
        { success: false, error: "Invalid zone" },
        { status: 400 }
      );
    }

    // Optional vehicle FK
    const [vehicle] = await query("SELECT vehicle_id FROM vehicles WHERE plate_number = ?", [reported_plate]);
    const vehicleId = vehicle?.vehicle_id || null;

    const result = await query(
      `INSERT INTO reports
        (firestore_id, reported_vehicle_id, reported_plate, reporter_user_id,
         reason_id, zone_id, note, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [firestore_id, vehicleId, reported_plate, user.user_id, reason.reason_id, zone.zone_id, note || null]
    );

    return NextResponse.json({
      success: true,
      data: { report_id: result.insertId },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { firestore_id, status, resolver_firebase_uid } = body;

    if (!firestore_id || !status) {
      return NextResponse.json(
        { success: false, error: "firestore_id and status required" },
        { status: 400 }
      );
    }

    let resolverUserId = null;
    if (resolver_firebase_uid) {
      const [user] = await query(
        "SELECT user_id FROM users WHERE firebase_uid = ?",
        [resolver_firebase_uid]
      );
      resolverUserId = user?.user_id || null;
    }

    await query(
      `UPDATE reports
       SET status = ?,
           resolved_at = CASE WHEN ? IN ('resolved', 'false_report') THEN CURRENT_TIMESTAMP ELSE resolved_at END,
           resolved_by_user_id = ?
       WHERE firestore_id = ?`,
      [status, status, resolverUserId, firestore_id]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
