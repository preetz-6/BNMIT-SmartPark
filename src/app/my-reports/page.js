"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, Activity, CheckCircle, Clock, XCircle, MapPin, AlertCircle } from "lucide-react";

export default function MyReportsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) { router.push("/login"); return; }
    setUser(JSON.parse(savedUser));
  }, [router]);

  useEffect(() => {
    if (!user) return;
    // No orderBy with where -> avoids composite index requirement
    // We sort client-side below
    const q = query(
      collection(db, "reports"),
      where("reporterUid", "==", user.uid)
    );
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // Sort by timestamp desc client-side
      docs.sort((a, b) => {
        const ta = a.timestamp?.toMillis ? a.timestamp.toMillis() : 0;
        const tb = b.timestamp?.toMillis ? b.timestamp.toMillis() : 0;
        return tb - ta;
      });
      setReports(docs);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, [user]);

  const getTime = (ts) => {
    if (!ts) return "Just now";
    try {
      const d = ts.toDate ? ts.toDate() : new Date(ts);
      return d.toLocaleString("en-IN", {
        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
      });
    } catch { return "Recent"; }
  };

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-2xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div>
            <h1 className="font-display text-xl text-ink-900">My Reports</h1>
            <p className="text-xs text-ink-700/70">All your submitted reports</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        {loading ? (
          <div className="text-center text-ink-700/60 py-12">Loading...</div>
        ) : reports.length === 0 ? (
          <div className="card-edit p-12 text-center">
            <Activity className="w-8 h-8 text-brass-500 mx-auto mb-3" />
            <p className="font-semibold text-ink-900 mb-1">No reports yet</p>
            <p className="text-sm text-ink-700/60 mb-5">When you submit a report, it'll show up here.</p>
            <button onClick={() => router.push("/report")} className="btn-accent inline-flex items-center gap-2">
              Report a Vehicle
            </button>
          </div>
        ) : (
          <div className="space-y-3 stagger">
            {reports.map((r) => {
              const isResolved = r.status === "resolved";
              const isFalse = r.status === "false_report";
              return (
                <div key={r.id} className="card-edit p-4 fade-up">
                  <div className="flex items-start gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isResolved ? "bg-sage-50" : isFalse ? "bg-ink-900/5" : "bg-brass-50"
                    }`}>
                      {isResolved ? <CheckCircle className="w-5 h-5 text-sage-600" />
                        : isFalse ? <XCircle className="w-5 h-5 text-ink-700" />
                        : <Clock className="w-5 h-5 text-brass-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-mono font-bold text-ink-900 tracking-wider">{r.reportedPlate}</div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          isResolved ? "bg-sage-50 text-sage-600"
                          : isFalse ? "bg-ink-900/5 text-ink-700"
                          : "bg-brass-50 text-brass-600"
                        }`}>
                          {r.status?.replace("_", " ")}
                        </span>
                      </div>
                      <div className="text-xs text-ink-700/60 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {(r.reason || "").replace(/_/g, " ")}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {(r.location || "").replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="text-[11px] text-ink-700/40 mt-1">{getTime(r.timestamp)}</div>
                      {r.note && (
                        <div className="mt-2 text-xs text-ink-700 bg-cream-50 rounded-lg p-2 italic">"{r.note}"</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
