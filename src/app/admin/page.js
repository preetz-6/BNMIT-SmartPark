"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Database, Users, Car, AlertCircle, Building2,
  RefreshCw, Loader2, BarChart3,
} from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState("stats");
  const [data, setData] = useState({ users: [], reports: [], zones: [], stats: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) { router.push("/login"); return; }
    fetchAll();
  }, [router]);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [u, r, z, s] = await Promise.all([
        fetch("/api/sql/users").then(x => x.json()).catch(() => ({data:[]})),
        fetch("/api/sql/reports").then(x => x.json()).catch(() => ({data:[]})),
        fetch("/api/sql/stats?type=zones").then(x => x.json()).catch(() => ({data:[]})),
        fetch("/api/sql/stats?type=summary").then(x => x.json()).catch(() => null),
      ]);
      setData({
        users: u.data || [],
        reports: r.data || [],
        zones: z.data || [],
        stats: s?.data || null,
      });
    } catch (err) {
      setError("Could not connect to MySQL. Run: brew services start mysql");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-5xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-sienna-500" />
              <h1 className="font-display text-xl text-ink-900">SQL Admin</h1>
            </div>
            <p className="text-xs text-ink-700/70">Live data from MySQL</p>
          </div>
          <button onClick={fetchAll} disabled={loading} className="p-2 hover:bg-ink-900/5 rounded-full">
            <RefreshCw className={`w-4 h-4 text-ink-900 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-5xl mx-auto">
        <div className="card-edit p-5 mb-5 flex items-center gap-4 fade-up">
          <div className="w-12 h-12 bg-ink-900 rounded-xl flex items-center justify-center flex-shrink-0">
            <Database className="w-6 h-6 text-brass-400" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl text-ink-900">Hybrid Database System</h2>
            <p className="text-sm text-ink-700">
              Live data from <code className="text-sienna-500 font-mono">bnmit_smartpark</code> (3NF normalized).
              Reports auto-sync from Firestore → MySQL.
            </p>
          </div>
        </div>

        {error && (
          <div className="card-edit p-4 mb-4 border-sienna-500/30">
            <div className="font-semibold text-sienna-700 mb-1">⚠️ MySQL Not Connected</div>
            <p className="text-sm text-ink-700">{error}</p>
          </div>
        )}

        {data.stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 stagger">
            <StatCard icon={Users} label="Users" value={data.stats.total_users} />
            <StatCard icon={AlertCircle} label="Reports" value={data.stats.total_reports} accent />
            <StatCard icon={Car} label="Vehicles" value={data.stats.total_vehicles} />
            <StatCard icon={Building2} label="Zones" value={data.stats.total_zones} />
          </div>
        )}

        <div className="flex gap-1 mb-4">
          {[
            { id: "stats", label: "Zones", icon: BarChart3 },
            { id: "reports", label: "Reports", icon: AlertCircle },
            { id: "users", label: "Users", icon: Users },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all ${
                tab === t.id ? "bg-ink-900 text-cream-50" : "bg-white border border-ink-900/10 text-ink-900 hover:border-ink-900"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-ink-700/40 mx-auto mb-2" />
            <p className="text-sm text-ink-700/60">Loading from MySQL...</p>
          </div>
        ) : tab === "stats" ? (
          <ZoneStats zones={data.zones} />
        ) : tab === "reports" ? (
          <DataTable rows={data.reports} columns={["report_id","reported_plate","reason_label","zone_code","reporter_email","status"]} />
        ) : (
          <DataTable rows={data.users} columns={["user_id","full_name","email","role_name","dept_code"]} />
        )}
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className={`rounded-xl p-5 fade-up ${accent ? "bg-ink-900 text-cream-50" : "bg-white border border-ink-900/5"}`}>
      <Icon className={`w-5 h-5 mb-3 ${accent ? "text-brass-400" : "text-sienna-500"}`} strokeWidth={1.5} />
      <div className={`font-display text-3xl ${accent ? "text-cream-50" : "text-ink-900"}`}>{value ?? "—"}</div>
      <div className={`text-[10px] uppercase tracking-wider font-bold ${accent ? "text-cream-50/60" : "text-ink-700/60"}`}>
        {label}
      </div>
    </div>
  );
}

function ZoneStats({ zones }) {
  if (!zones || zones.length === 0) {
    return <div className="card-edit p-8 text-center text-ink-700/60 text-sm">No zone data. Seed MySQL with sample-data.sql.</div>;
  }
  return (
    <div className="space-y-2 stagger">
      {zones.map((z) => {
        const pct = z.occupancy_percent || 0;
        const color = pct > 80 ? "bg-sienna-500" : pct > 60 ? "bg-brass-500" : "bg-sage-500";
        return (
          <div key={z.zone_code} className="card-edit p-4 fade-up">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="font-semibold text-ink-900">{z.zone_name}</div>
                <div className="text-xs text-ink-700/60">{z.zone_code} · {z.total_reports || 0} reports</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-ink-900">{z.current_occupied}/{z.total_capacity}</div>
                <div className="text-xs text-ink-700/60">{z.available_slots} available</div>
              </div>
            </div>
            <div className="h-2 bg-ink-900/5 rounded-full overflow-hidden">
              <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DataTable({ rows, columns }) {
  if (!rows || rows.length === 0) {
    return <div className="card-edit p-8 text-center text-ink-700/60 text-sm">No data yet.</div>;
  }
  return (
    <div className="card-edit overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-ink-900/5 border-b border-ink-900/10">
            <tr>
              {columns.map((col) => (
                <th key={col} className="px-3 py-2 text-left font-mono font-bold text-ink-900 uppercase tracking-wider">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-900/5">
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-cream-50">
                {columns.map((col) => (
                  <td key={col} className="px-3 py-2 text-ink-900 font-mono truncate max-w-[180px]">
                    {r[col] !== null && r[col] !== undefined ? String(r[col]).slice(0,40) : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
