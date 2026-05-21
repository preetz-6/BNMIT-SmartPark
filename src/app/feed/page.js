"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, CheckCircle, Clock, XCircle, MapPin, TrendingUp, Activity } from "lucide-react";

export default function FeedPage() {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) { router.push("/login"); return; }
    const q = query(collection(db, "reports"), orderBy("timestamp", "desc"), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      setReports(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [router]);

  const getTime = (ts) => {
    if (!ts) return "Just now";
    try {
      const d = ts.toDate ? ts.toDate() : new Date(ts);
      const m = Math.floor((Date.now() - d.getTime()) / 60000);
      if (m < 1) return "Just now";
      if (m < 60) return `${m}m ago`;
      const h = Math.floor(m / 60);
      if (h < 24) return `${h}h ago`;
      return d.toLocaleDateString();
    } catch { return "Recent"; }
  };

  const maskEmail = (email) => {
    if (!email) return "Anonymous";
    const [n, d] = email.split("@");
    if (!d) return email;
    return `${n.slice(0,2)}***@${d}`;
  };

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-2xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div className="flex-1">
            <h1 className="font-display text-xl text-ink-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sienna-500" /> Activity Feed
            </h1>
            <p className="text-xs text-ink-700/70">All campus reports · live</p>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 bg-sage-50 rounded-full">
            <div className="w-1.5 h-1.5 bg-sage-500 rounded-full pulse-subtle" />
            <span className="text-[10px] font-bold text-sage-700 uppercase tracking-wider">Live</span>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        {loading ? (
          <div className="text-center text-ink-700/60 py-12">Loading feed...</div>
        ) : reports.length === 0 ? (
          <div className="card-edit p-12 text-center">
            <Activity className="w-8 h-8 text-sienna-500 mx-auto mb-3" />
            <p className="font-semibold text-ink-900 mb-1">Feed is quiet</p>
            <p className="text-sm text-ink-700/60">No reports across campus yet.</p>
          </div>
        ) : (
          <div className="space-y-3 stagger">
            {reports.map((r) => {
              const isResolved = r.status === "resolved";
              const isFalse = r.status === "false_report";
              return (
                <div key={r.id} className="card-edit p-4 fade-up">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isResolved ? "bg-sage-50" : isFalse ? "bg-ink-900/5" : "bg-brass-50"
                    }`}>
                      {isResolved ? <CheckCircle className="w-5 h-5 text-sage-600" />
                        : isFalse ? <XCircle className="w-5 h-5 text-ink-700" />
                        : <Clock className="w-5 h-5 text-brass-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-ink-900 tracking-wider">{r.reportedPlate}</span>
                        <span className="text-xs text-ink-700/40">·</span>
                        <span className="text-xs text-ink-700 capitalize">{(r.reason || "").replace(/_/g, " ")}</span>
                      </div>
                      <div className="text-xs text-ink-700/60 flex items-center gap-2 mt-1 flex-wrap">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{(r.location || "").replace(/_/g, " ")}</span>
                        <span>·</span>
                        <span>by {maskEmail(r.reporterEmail)}</span>
                        <span>·</span>
                        <span>{getTime(r.timestamp)}</span>
                      </div>
                      <span className={`inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        isResolved ? "bg-sage-50 text-sage-600"
                        : isFalse ? "bg-ink-900/5 text-ink-700"
                        : "bg-brass-50 text-brass-600"
                      }`}>
                        {r.status?.replace("_", " ")}
                      </span>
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
