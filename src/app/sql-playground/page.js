"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Database, Play, AlertCircle, CheckCircle, Loader2, Code, Sparkles } from "lucide-react";

export default function SQLPlaygroundPage() {
  const router = useRouter();
  const [query, setQuery] = useState("SELECT * FROM users LIMIT 10;");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) router.push("/login");
  }, [router]);

  const runQuery = async () => {
    setError("");
    setResult(null);
    setRunning(true);
    try {
      const res = await fetch("/api/sql/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql: query }),
      });
      const data = await res.json();
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || "Query failed");
      }
    } catch (err) {
      setError("Network error. Is the server running?");
    } finally {
      setRunning(false);
    }
  };

  const presets = [
    {
      name: "All users",
      sql: "SELECT user_id, email, full_name, role_id, dept_id FROM users LIMIT 20;",
    },
    {
      name: "Reports with joins",
      sql: "SELECT * FROM vw_reports_full LIMIT 10;",
    },
    {
      name: "Zone occupancy",
      sql: "SELECT zone_name, current_occupied, total_capacity, occupancy_percent FROM vw_zone_stats;",
    },
    {
      name: "Top reporters",
      sql: `SELECT u.full_name, u.email, COUNT(r.report_id) AS reports
FROM users u
LEFT JOIN reports r ON u.user_id = r.reporter_user_id
GROUP BY u.user_id
ORDER BY reports DESC
LIMIT 5;`,
    },
    {
      name: "Departments with most reports",
      sql: `SELECT d.dept_name, COUNT(r.report_id) AS report_count
FROM departments d
JOIN users u ON d.dept_id = u.dept_id
LEFT JOIN reports r ON u.user_id = r.reporter_user_id
GROUP BY d.dept_id
ORDER BY report_count DESC;`,
    },
    {
      name: "Pending reports",
      sql: "SELECT COUNT(*) AS pending_count FROM reports WHERE status = 'pending';",
    },
    {
      name: "All vehicles",
      sql: "SELECT plate_number, vehicle_type, make_model, color FROM vehicles LIMIT 15;",
    },
    {
      name: "Daily summary",
      sql: "SELECT * FROM vw_daily_report_summary;",
    },
  ];

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-5xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl text-ink-900">SQL Playground</h1>
              <span className="eyebrow text-sienna-500">Live</span>
            </div>
            <p className="text-xs text-ink-700/70">Run queries against the live MySQL database</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-5xl mx-auto">
        <div className="mb-8 fade-up">
          <div className="eyebrow text-sienna-500 mb-2">For Faculty · Demo</div>
          <h2 className="headline-lg text-ink-900">
            Live SQL <span className="italic text-gradient-warm">execution.</span>
          </h2>
          <p className="text-ink-700 mt-2 max-w-2xl">
            Run any SELECT query against our normalized 3NF database. Proves the MySQL backend is real and queryable.
          </p>
        </div>

        {/* Preset queries */}
        <div className="mb-6 fade-up" style={{animationDelay: "0.1s"}}>
          <div className="eyebrow text-ink-900/60 mb-3">Try a preset</div>
          <div className="flex flex-wrap gap-2">
            {presets.map((p, i) => (
              <button
                key={i}
                onClick={() => setQuery(p.sql)}
                className="px-3 py-1.5 bg-white border border-ink-900/15 hover:border-ink-900 text-ink-900 rounded-full text-xs font-semibold transition-colors"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Query editor */}
        <div className="card-edit overflow-hidden mb-6 fade-up" style={{animationDelay: "0.15s"}}>
          <div className="bg-ink-900 text-cream-50 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs">
              <Code className="w-3.5 h-3.5 text-brass-400" />
              <span className="font-mono text-cream-50/80">query.sql</span>
            </div>
            <button
              onClick={runQuery}
              disabled={running || !query.trim()}
              className="bg-sienna-500 hover:bg-sienna-600 text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
            >
              {running ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
              Run
            </button>
          </div>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={6}
            className="w-full px-4 py-3 font-mono text-sm bg-ink-900/95 text-cream-50 focus:outline-none resize-none"
            placeholder="SELECT * FROM users LIMIT 10;"
            spellCheck={false}
          />
        </div>

        {/* Security note */}
        <div className="card-edit p-4 mb-6 bg-brass-50 border-brass-200 fade-up" style={{animationDelay: "0.2s"}}>
          <div className="flex items-start gap-2 text-xs">
            <AlertCircle className="w-4 h-4 text-brass-600 flex-shrink-0 mt-0.5" />
            <div className="text-ink-900">
              <span className="font-semibold">Read-only sandbox.</span> Only SELECT queries allowed.
              All input is sanitized to prevent SQL injection. INSERT/UPDATE/DELETE are blocked.
            </div>
          </div>
        </div>

        {/* Result */}
        {error && (
          <div className="card-edit p-5 mb-6 border-sienna-500/30 fade-up">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-sienna-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-ink-900 mb-1">Query Error</h3>
                <pre className="text-xs text-sienna-700 font-mono">{error}</pre>
              </div>
            </div>
          </div>
        )}

        {result && (
          <div className="card-edit overflow-hidden fade-up">
            <div className="bg-sage-50 border-b border-sage-200 px-4 py-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-sage-600" />
              <span className="text-xs font-semibold text-sage-700">
                Query OK · {result.rowCount || 0} rows · {result.executionTime || 0}ms
              </span>
            </div>
            {result.data && result.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-ink-900/5">
                    <tr>
                      {Object.keys(result.data[0]).map((col) => (
                        <th key={col} className="px-3 py-2 text-left font-mono font-bold text-ink-900 uppercase tracking-wider">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-900/5">
                    {result.data.map((row, i) => (
                      <tr key={i} className="hover:bg-cream-50">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="px-3 py-2 font-mono text-ink-900">
                            {val === null ? <span className="text-ink-700/40 italic">null</span> : String(val).slice(0, 50)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-ink-700/60 text-sm">
                Query executed successfully but returned no rows.
              </div>
            )}
          </div>
        )}

        {/* SQL teaching */}
        <div className="card-edit p-5 mt-8 fade-up" style={{animationDelay: "0.3s"}}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-sienna-500" />
            <span className="eyebrow text-sienna-500">Quick SQL reference</span>
          </div>
          <div className="grid md:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="font-semibold text-ink-900 mb-1">Tables (9)</div>
              <p className="text-ink-700">
                <code>users, vehicles, reports, departments, roles, parking_zones, report_reasons, parking_announcements, slot_logs</code>
              </p>
            </div>
            <div>
              <div className="font-semibold text-ink-900 mb-1">Views (3)</div>
              <p className="text-ink-700">
                <code>vw_reports_full, vw_zone_stats, vw_daily_report_summary</code>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
