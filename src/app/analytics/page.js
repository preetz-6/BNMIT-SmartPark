"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, TrendingUp, BarChart3, PieChart as PieIcon, Activity,
  AlertCircle, Users, Building2, RefreshCw,
} from "lucide-react";

export default function AnalyticsPage() {
  const router = useRouter();
  const [data, setData] = useState({ summary: null, zones: [], topReasons: [], daily: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) router.push("/login");
    fetchAll();
  }, [router]);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [summary, zones, topReasons, daily] = await Promise.all([
        fetch("/api/sql/stats?type=summary").then(r => r.json()).catch(() => null),
        fetch("/api/sql/stats?type=zones").then(r => r.json()).catch(() => ({data:[]})),
        fetch("/api/sql/stats?type=top-reasons").then(r => r.json()).catch(() => ({data:[]})),
        fetch("/api/sql/stats?type=daily").then(r => r.json()).catch(() => ({data:[]})),
      ]);
      setData({
        summary: summary?.data || null,
        zones: zones?.data || [],
        topReasons: topReasons?.data || [],
        daily: daily?.data || [],
      });
    } catch (err) {
      setError("Could not load analytics");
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
            <h1 className="font-display text-xl text-ink-900">Analytics</h1>
            <p className="text-xs text-ink-700/70">Live insights from MySQL aggregations</p>
          </div>
          <button onClick={fetchAll} className="p-2 hover:bg-ink-900/5 rounded-full">
            <RefreshCw className={`w-4 h-4 text-ink-900 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-5xl mx-auto">
        <div className="mb-8 fade-up">
          <div className="eyebrow text-sienna-500 mb-2">SQL · Analytics</div>
          <h2 className="headline-lg text-ink-900">Numbers that <span className="italic text-gradient-warm">matter.</span></h2>
        </div>

        {error && (
          <div className="card-edit p-4 mb-6 border-sienna-500/20">
            <p className="text-sm text-sienna-600">{error} — make sure MySQL is running and seeded.</p>
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 stagger">
          <BigStat icon={Users}       label="Users"        value={data.summary?.total_users ?? "—"} fade />
          <BigStat icon={AlertCircle} label="Reports"      value={data.summary?.total_reports ?? "—"} fade accent />
          <BigStat icon={Activity}    label="Pending"      value={data.summary?.pending_reports ?? "—"} fade />
          <BigStat icon={Building2}   label="Zones"        value={data.summary?.total_zones ?? "—"} fade />
        </div>

        {/* Zone chart */}
        <div className="card-edit p-6 mb-6 fade-up" style={{animationDelay:"0.2s"}}>
          <h3 className="font-display text-2xl text-ink-900 mb-1">Zone Occupancy</h3>
          <p className="text-xs text-ink-700/70 mb-6">Live data from <code className="text-sienna-500">vw_zone_stats</code> SQL view</p>

          {data.zones.length === 0 ? (
            <div className="text-center text-ink-700/60 py-8 text-sm">No zone data. Seed MySQL.</div>
          ) : (
            <div className="space-y-4">
              {data.zones.map((z) => {
                const pct = z.occupancy_percent || 0;
                const color = pct > 80 ? "bg-sienna-500" : pct > 60 ? "bg-brass-500" : "bg-sage-500";
                return (
                  <div key={z.zone_code}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="font-semibold text-ink-900">{z.zone_name}</div>
                        <div className="text-xs text-ink-700/60">{z.zone_code} · {z.total_reports || 0} reports</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-ink-900">
                          {z.current_occupied}/{z.total_capacity}
                        </div>
                        <div className="text-xs text-ink-700/60">{pct}% full</div>
                      </div>
                    </div>
                    <div className="h-2 bg-ink-900/5 rounded-full overflow-hidden">
                      <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top reasons (bar chart) */}
        <div className="card-edit p-6 mb-6 fade-up" style={{animationDelay:"0.25s"}}>
          <h3 className="font-display text-2xl text-ink-900 mb-1">Top Violation Reasons</h3>
          <p className="text-xs text-ink-700/70 mb-6">From SQL <code className="text-sienna-500">GROUP BY reason_id</code> query</p>

          {data.topReasons.length === 0 ? (
            <div className="text-center text-ink-700/60 py-8 text-sm">No reports yet.</div>
          ) : (
            <div className="space-y-3">
              {data.topReasons.map((r, i) => {
                const max = Math.max(...data.topReasons.map(x => x.count || 0), 1);
                const pct = ((r.count || 0) / max) * 100;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-32 text-sm text-ink-900 truncate">{r.reason_label}</div>
                    <div className="flex-1 h-6 bg-ink-900/5 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sienna-500 to-brass-500 flex items-center justify-end px-2 transition-all duration-1000"
                        style={{ width: `${pct}%` }}
                      >
                        <span className="text-[10px] font-bold text-white">{r.count}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Daily summary */}
        <div className="card-edit p-6 fade-up" style={{animationDelay:"0.3s"}}>
          <h3 className="font-display text-2xl text-ink-900 mb-1">Daily Report Trend</h3>
          <p className="text-xs text-ink-700/70 mb-6">From <code className="text-sienna-500">vw_daily_report_summary</code> view</p>

          {data.daily.length === 0 ? (
            <div className="text-center text-ink-700/60 py-8 text-sm">No daily data yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-ink-700/60 border-b border-ink-900/10">
                    <th className="pb-2">Date</th>
                    <th className="pb-2 text-right">Total</th>
                    <th className="pb-2 text-right">Pending</th>
                    <th className="pb-2 text-right">Resolved</th>
                    <th className="pb-2 text-right">False</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/5">
                  {data.daily.slice(0, 10).map((d, i) => (
                    <tr key={i}>
                      <td className="py-2 font-mono text-xs">{new Date(d.report_date).toLocaleDateString("en-IN")}</td>
                      <td className="py-2 text-right font-semibold">{d.total_reports}</td>
                      <td className="py-2 text-right text-brass-600">{d.pending}</td>
                      <td className="py-2 text-right text-sage-600">{d.resolved}</td>
                      <td className="py-2 text-right text-ink-700/60">{d.false_reports}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function BigStat({ icon: Icon, label, value, accent }) {
  return (
    <div className={`fade-up rounded-2xl p-5 ${accent ? "bg-ink-900 text-cream-50" : "bg-white border border-ink-900/5"}`}>
      <Icon className={`w-5 h-5 mb-3 ${accent ? "text-brass-400" : "text-sienna-500"}`} strokeWidth={1.5} />
      <div className={`font-display text-3xl ${accent ? "text-cream-50" : "text-ink-900"}`}>{value}</div>
      <div className={`text-[10px] uppercase tracking-wider font-bold ${accent ? "text-cream-50/60" : "text-ink-700/60"}`}>
        {label}
      </div>
    </div>
  );
}
