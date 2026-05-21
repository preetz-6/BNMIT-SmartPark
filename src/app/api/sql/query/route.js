// ═══════════════════════════════════════════════════════════
// /api/sql/query
// Safe SELECT-only query execution for the SQL Playground
// Blocks: INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, etc.
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { query } from "@/lib/mysql";

export async function POST(request) {
  try {
    const body = await request.json();
    const { sql } = body;

    if (!sql || typeof sql !== "string") {
      return NextResponse.json(
        { success: false, error: "SQL query required" },
        { status: 400 }
      );
    }

    // SAFETY: Only allow SELECT queries
    const cleaned = sql.trim().toLowerCase();

    // Block dangerous keywords
    const banned = [
      "insert ", "update ", "delete ", "drop ", "alter ", "truncate ",
      "create ", "rename ", "grant ", "revoke ", "lock ", "unlock ",
      "call ", "set ", "shutdown", "kill ",
    ];

    for (const word of banned) {
      if (cleaned.includes(word)) {
        return NextResponse.json(
          { success: false, error: `Blocked keyword: "${word.trim()}". Only SELECT queries are allowed.` },
          { status: 403 }
        );
      }
    }

    // Must start with SELECT or SHOW (allow SHOW for schema inspection)
    if (!cleaned.startsWith("select") && !cleaned.startsWith("show") && !cleaned.startsWith("describe") && !cleaned.startsWith("desc ")) {
      return NextResponse.json(
        { success: false, error: "Only SELECT, SHOW, and DESCRIBE queries are allowed in this sandbox." },
        { status: 403 }
      );
    }

    // Disallow multiple statements (basic protection)
    if (cleaned.split(";").filter(s => s.trim()).length > 1) {
      return NextResponse.json(
        { success: false, error: "Multiple statements not allowed. One query at a time." },
        { status: 403 }
      );
    }

    // Execute
    const start = Date.now();
    const rows = await query(sql);
    const executionTime = Date.now() - start;

    return NextResponse.json({
      success: true,
      data: rows,
      rowCount: Array.isArray(rows) ? rows.length : 0,
      executionTime,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
