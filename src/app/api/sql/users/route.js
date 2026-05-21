// ═══════════════════════════════════════════════════════════
// /api/sql/users
//   GET  → List all users (joined with role + dept)
//   POST → Create new user (called when Firestore user is created)
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { query } from "@/lib/mysql";

export async function GET() {
  try {
    const users = await query(`
      SELECT
        u.user_id,
        u.firebase_uid,
        u.email,
        u.full_name,
        u.phone,
        u.is_verified,
        r.role_name,
        d.dept_code,
        d.dept_name,
        u.created_at
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.role_id
      LEFT JOIN departments d ON u.dept_id = d.dept_id
      ORDER BY u.created_at DESC
      LIMIT 100
    `);
    return NextResponse.json({ success: true, data: users });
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
    const { firebase_uid, email, full_name, role_name = "student" } = body;

    if (!firebase_uid || !email) {
      return NextResponse.json(
        { success: false, error: "firebase_uid and email required" },
        { status: 400 }
      );
    }

    // Get role_id from role_name
    const roles = await query("SELECT role_id FROM roles WHERE role_name = ?", [role_name]);
    if (roles.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid role" },
        { status: 400 }
      );
    }
    const roleId = roles[0].role_id;

    // Check if user already exists
    const existing = await query(
      "SELECT user_id FROM users WHERE firebase_uid = ? OR email = ?",
      [firebase_uid, email]
    );

    if (existing.length > 0) {
      return NextResponse.json({
        success: true,
        data: { user_id: existing[0].user_id, alreadyExists: true },
      });
    }

    // Insert
    const result = await query(
      `INSERT INTO users (firebase_uid, email, full_name, role_id, is_verified)
       VALUES (?, ?, ?, ?, TRUE)`,
      [firebase_uid, email, full_name || email.split("@")[0], roleId]
    );

    return NextResponse.json({
      success: true,
      data: { user_id: result.insertId },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
