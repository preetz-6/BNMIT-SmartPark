"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  collection, query, orderBy, onSnapshot, doc, updateDoc, addDoc,
  where, serverTimestamp, getDocs,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Shield, ArrowLeft, CheckCircle, XCircle, Clock, AlertCircle,
  Megaphone, MapPin, User, Loader2, Search,
} from "lucide-react";

export default function SecurityDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [resolving, setResolving] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [ann, setAnn] = useState({ title: "", message: "", statusType: "OPEN" });
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) { router.push("/login"); return; }
    setUser(JSON.parse(savedUser));
  }, [router]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "reports"), orderBy("timestamp", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setReports(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  const updateStatus = async (id, newStatus) => {
    setResolving(id);
    try {
      await updateDoc(doc(db, "reports", id), {
        status: newStatus,
        resolvedBy: user.email,
        resolvedAt: serverTimestamp(),
      });
      try {
        await fetch("/api/sql/reports", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firestore_id: id, status: newStatus, resolver_firebase_uid: user.uid,
          }),
        });
      } catch (e) { console.warn(e); }
    } catch (err) { alert("Failed to update"); }
    finally { setResolving(null); }
  };

  const post = async () => {
    if (!ann.title || !ann.message) return;
    setPosting(true);
    try {
      // Deactivate old
      const old = await getDocs(query(collection(db, "announcements"), where("isActive", "==", true)));
      for (const d of old.docs) {
        await updateDoc(doc(db, "announcements", d.id), { isActive: false });
      }
      await addDoc(collection(db, "announcements"), {
        ...ann, postedBy: user.email,
        postedAt: serverTimestamp(), isActive: true,
      });
      setShowModal(false);
      setAnn({ title: "", message: "", statusType: "OPEN" });
      alert("✓ Announcement posted!");
    } catch (err) { alert("Failed"); }
    finally { setPosting(false); }
  };

  const filtered = reports.filter((r) => {
    const matchStatus = filter === "all" || r.status === filter;
    const matchSearch = !search ||
      r.reportedPlate?.toUpperCase().includes(search.toUpperCase()) ||
      r.reporterEmail?.includes(search);
    return matchStatus && matchSearch;
  });

  const stats = {
    pending: reports.filter(r => r.status === "pending").length,
    resolved: reports.filter(r => r.status === "resolved").length,
    falseR: reports.filter(r => r.status === "false_report").length,
    total: reports.length,
  };

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-3 max-w-3xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-sage-600" />
              <h1 className="font-display text-xl text-ink-900">Security Panel</h1>
            </div>
            <p className="text-xs text-ink-700/70">Manage all campus reports</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-ink-900 hover:bg-sienna-500 text-cream-50 rounded-full text-xs font-semibold transition-colors"
          >
            <Megaphone className="w-3.5 h-3.5" /> Announce
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-3xl mx-auto">
        <div className="grid grid-cols-4 gap-2 mb-4 fade-up">
          <Stat label="Pending" value={stats.pending} color="brass" />
          <Stat label="Resolved" value={stats.resolved} color="sage" />
          <Stat label="False" value={stats.falseR} color="ink" />
          <Stat label="Total" value={stats.total} color="sienna" />
        </div>

        <div className="card-edit p-3 mb-4 fade-up" style={{animationDelay: "0.1s"}}>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-ink-700/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search plate or reporter..."
              className="w-full pl-9 pr-3 py-2 bg-cream-50 border border-ink-900/15 rounded-lg text-sm focus:border-ink-900 outline-none"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: "pending",      label: "Pending",  count: stats.pending },
              { id: "resolved",     label: "Resolved", count: stats.resolved },
              { id: "false_report", label: "False",    count: stats.falseR },
              { id: "all",          label: "All",      count: stats.total },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  filter === f.id ? "bg-ink-900 text-cream-50" : "bg-white border border-ink-900/10 text-ink-900 hover:border-ink-900"
                }`}
              >
                {f.label} <span className="opacity-60">({f.count})</span>
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card-edit p-12 text-center">
            <CheckCircle className="w-8 h-8 text-sage-500 mx-auto mb-2" />
            <p className="font-semibold text-ink-900 text-sm">All caught up</p>
            <p className="text-xs text-ink-700/60 mt-1">No {filter !== "all" && filter} reports.</p>
          </div>
        ) : (
          <div className="space-y-3 stagger">
            {filtered.map((r) => <SecCard key={r.id} report={r} onUpdate={updateStatus} resolving={resolving === r.id} />)}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 fade-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-ink-900 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-sienna-500" /> Post Announcement
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-ink-900/5 rounded">
                <XCircle className="w-5 h-5 text-ink-700" />
              </button>
            </div>

            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs uppercase tracking-wider font-bold text-ink-900/70 mb-1.5 block">Status</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { id: "OPEN", emoji: "🟢" },
                    { id: "LIMITED", emoji: "🟡" },
                    { id: "FULL", emoji: "🔴" },
                    { id: "CLOSED", emoji: "⚫" },
                    { id: "EVENT", emoji: "🟣" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setAnn({ ...ann, statusType: s.id })}
                      className={`p-2 rounded-lg border-2 text-xs font-semibold ${
                        ann.statusType === s.id ? "border-ink-900 bg-ink-900/5" : "border-ink-900/10 bg-white"
                      }`}
                    >
                      <div className="text-lg">{s.emoji}</div>
                      <div className="text-[10px] mt-0.5 text-ink-900">{s.id}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider font-bold text-ink-900/70 mb-1.5 block">Title</label>
                <input
                  type="text"
                  value={ann.title}
                  onChange={(e) => setAnn({ ...ann, title: e.target.value })}
                  placeholder="e.g. Parking Full Today"
                  className="w-full px-3 py-2.5 border border-ink-900/15 rounded-lg focus:border-ink-900 outline-none text-sm"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider font-bold text-ink-900/70 mb-1.5 block">Message</label>
                <textarea
                  value={ann.message}
                  onChange={(e) => setAnn({ ...ann, message: e.target.value })}
                  placeholder="Details for students..."
                  rows={3}
                  className="w-full px-3 py-2.5 border border-ink-900/15 rounded-lg focus:border-ink-900 outline-none text-sm resize-none"
                  maxLength={300}
                />
              </div>
            </div>

            <button
              onClick={post}
              disabled={posting || !ann.title || !ann.message}
              className="w-full btn-accent py-3 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {posting ? <><Loader2 className="w-4 h-4 animate-spin" /> Posting...</> : <><Megaphone className="w-4 h-4" /> Broadcast</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  const colors = {
    brass: "bg-brass-50 text-brass-600",
    sage: "bg-sage-50 text-sage-600",
    ink: "bg-ink-900/5 text-ink-900",
    sienna: "bg-sienna-50 text-sienna-600",
  };
  return (
    <div className={`rounded-xl p-3 ${colors[color]}`}>
      <div className="font-display text-2xl">{value}</div>
      <div className="text-[10px] uppercase tracking-wider font-bold opacity-80">{label}</div>
    </div>
  );
}

function SecCard({ report, onUpdate, resolving }) {
  const isPending = report.status === "pending";
  const isResolved = report.status === "resolved";
  const isFalse = report.status === "false_report";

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

  return (
    <div className="card-edit p-4 fade-up">
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isResolved ? "bg-sage-50" : isFalse ? "bg-ink-900/5" : "bg-brass-50"
        }`}>
          {isResolved ? <CheckCircle className="w-5 h-5 text-sage-600" />
            : isFalse ? <XCircle className="w-5 h-5 text-ink-700" />
            : <Clock className="w-5 h-5 text-brass-600" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono font-bold text-lg text-ink-900 tracking-wider">{report.reportedPlate}</div>
          <div className="text-xs text-ink-700/60 flex items-center gap-3 mt-0.5 flex-wrap">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {(report.location || "").replace(/_/g, " ")}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {getTime(report.timestamp)}
            </span>
          </div>
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
          isResolved ? "bg-sage-50 text-sage-600"
          : isFalse ? "bg-ink-900/5 text-ink-700"
          : "bg-brass-50 text-brass-600"
        }`}>
          {report.status?.replace("_", " ")}
        </span>
      </div>

      <div className="bg-cream-50 rounded-lg p-3 mb-3 text-xs space-y-1.5">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-3 h-3 text-sienna-500" />
          <span className="text-ink-700/60">Reason:</span>
          <span className="text-ink-900 font-semibold capitalize">{(report.reason || "").replace(/_/g, " ")}</span>
        </div>
        <div className="flex items-center gap-2">
          <User className="w-3 h-3 text-sienna-500" />
          <span className="text-ink-700/60">Reporter:</span>
          <span className="text-ink-900 font-medium truncate">{report.reporterEmail}</span>
        </div>
        {report.note && (
          <div className="pt-1.5 border-t border-ink-900/10 text-ink-700 italic">"{report.note}"</div>
        )}
      </div>

      {isPending && (
        <div className="flex gap-2">
          <button
            onClick={() => onUpdate(report.id, "resolved")}
            disabled={resolving}
            className="flex-1 bg-sage-500 hover:bg-sage-600 text-cream-50 font-semibold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {resolving ? <Loader2 className="w-3 h-3 animate-spin" /> : <><CheckCircle className="w-3 h-3" /> Resolve</>}
          </button>
          <button
            onClick={() => onUpdate(report.id, "false_report")}
            disabled={resolving}
            className="flex-1 bg-white border border-ink-900/15 text-ink-700 font-semibold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 hover:bg-ink-900/5"
          >
            <XCircle className="w-3 h-3" /> False
          </button>
        </div>
      )}
    </div>
  );
}
