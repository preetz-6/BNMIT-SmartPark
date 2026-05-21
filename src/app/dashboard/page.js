"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import {
  collection, query, orderBy, limit, onSnapshot, doc, getDoc, where,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import {
  AlertCircle, Activity, LogOut, Bell, MapPin, CheckCircle, Clock,
  Plus, Shield, TrendingUp, ScanLine, ChevronRight, Sparkles, ArrowRight,
  BarChart3, Trophy, Database, Search, QrCode, Building2,
} from "lucide-react";
import Logo from "@/components/Logo";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [parkingStatus, setParkingStatus] = useState("OPEN");
  const [statusMessage, setStatusMessage] = useState("All zones have open slots");
  const [recentReports, setRecentReports] = useState([]);
  const [stats, setStats] = useState({ pending: 0, resolved: 0, total: 0 });
  const [myReportCount, setMyReportCount] = useState(0);
  const [time, setTime] = useState("");

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) {
      router.push("/login");
      return;
    }
    const parsedUser = JSON.parse(savedUser);
    setUser(parsedUser);

    const fetchUserData = async () => {
      try {
        const userRef = doc(db, "users", parsedUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) setUserData(userSnap.data());
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchUserData();
  }, [router]);

  // Time of day greeting
  useEffect(() => {
    const update = () => {
      const h = new Date().getHours();
      if (h < 12) setTime("morning");
      else if (h < 17) setTime("afternoon");
      else setTime("evening");
    };
    update();
    const i = setInterval(update, 60000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (!user) return;
    const annQ = query(
      collection(db, "announcements"),
      where("isActive", "==", true),
      limit(5)
    );
    const unsub = onSnapshot(annQ, (snap) => {
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setParkingStatus(data.statusType || "OPEN");
        setStatusMessage(data.message || "All zones have open slots");
      }
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "reports"), orderBy("timestamp", "desc"), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reports = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setRecentReports(reports);
      const pending = reports.filter((r) => r.status === "pending").length;
      const resolved = reports.filter((r) => r.status === "resolved").length;
      setStats({ pending, resolved, total: reports.length });
      setMyReportCount(reports.filter((r) => r.reporterUid === user.uid).length);
    });
    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.localStorage.removeItem("bnmitUser");
      router.push("/");
    } catch (err) { console.error(err); }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-grain">
        <div className="text-center">
          <Logo size={64} />
          <p className="text-ink-700/60 text-sm mt-4">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const statusConfig = {
    OPEN:    { dot: "bg-sage-500",    text: "text-sage-600",    label: "Parking Available" },
    LIMITED: { dot: "bg-brass-500",   text: "text-brass-600",   label: "Limited Slots" },
    FULL:    { dot: "bg-sienna-500",  text: "text-sienna-600",  label: "Parking Full" },
    CLOSED:  { dot: "bg-ink-700",     text: "text-ink-700",     label: "Parking Closed" },
    EVENT:   { dot: "bg-brass-400",   text: "text-brass-600",   label: "Event Day" },
  };
  const status = statusConfig[parkingStatus] || statusConfig.OPEN;
  const displayName = userData?.name || user?.email?.split("@")[0] || "Friend";

  return (
    <div className="min-h-screen bg-grain pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-3 max-w-3xl mx-auto flex items-center justify-between">
          <Logo size={32} showWord />
          <div className="flex items-center gap-1">
            <button onClick={() => router.push("/feed")} className="p-2 hover:bg-ink-900/5 rounded-full relative">
              <Bell className="w-4 h-4 text-ink-900" />
              {stats.pending > 0 && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-sienna-500 rounded-full" />
              )}
            </button>
            <button onClick={handleLogout} className="p-2 hover:bg-ink-900/5 rounded-full" title="Logout">
              <LogOut className="w-4 h-4 text-ink-900" />
            </button>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-3xl mx-auto">
        {/* Greeting */}
        <div className="mb-8 fade-up">
          <div className="eyebrow text-sienna-500 mb-3">
            Good {time}
          </div>
          <h1 className="headline-lg text-ink-900 capitalize">
            Hello, <span className="italic text-gradient-warm">{displayName}.</span>
          </h1>
        </div>

        {/* Live status */}
        <div className="card-edit p-5 mb-6 fade-up" style={{animationDelay: "0.1s"}}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${status.dot} pulse-subtle`} />
              <span className={`eyebrow ${status.text}`}>{status.label}</span>
            </div>
            <span className="text-xs text-ink-700/60">Live</span>
          </div>
          <p className="text-ink-900 text-sm">{statusMessage}</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-8 fade-up" style={{animationDelay: "0.15s"}}>
          <StatBlock num={stats.pending} label="Pending" accent="sienna" />
          <StatBlock num={stats.resolved} label="Resolved" accent="sage" />
          <StatBlock num={myReportCount} label="Yours" accent="brass" />
        </div>

        {/* AI Scanner — Big highlight card */}
        <button
          onClick={() => router.push("/scan")}
          className="w-full bg-ink-900 hover:bg-ink-700 text-cream-50 rounded-2xl p-6 mb-8 text-left transition-all hover:scale-[1.01] fade-up relative overflow-hidden"
          style={{animationDelay: "0.2s"}}
        >
          <div className="absolute -top-8 -right-8 w-40 h-40 bg-sienna-500/20 rounded-full blur-3xl" />
          <div className="relative flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-cream-50/10 flex items-center justify-center flex-shrink-0">
              <ScanLine className="w-7 h-7 text-brass-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <div className="eyebrow text-brass-400 mb-1">AI · Enhanced v2</div>
              <h3 className="font-display text-xl text-cream-50">Scan Number Plate</h3>
              <p className="text-cream-50/60 text-sm">Image preprocessing for better accuracy</p>
            </div>
            <ArrowRight className="w-5 h-5 text-cream-50/40 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {/* Quick actions grid */}
        <div className="mb-8 fade-up" style={{animationDelay: "0.25s"}}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-px bg-ink-900/20" />
            <span className="eyebrow text-ink-900/60">Quick actions</span>
          </div>
          <div className="grid grid-cols-2 gap-3 stagger">
            <ActionCard onClick={() => router.push("/report")} icon={AlertCircle} title="Report" sub="Wrongly parked" />
            <ActionCard onClick={() => router.push("/my-reports")} icon={Activity} title="My Reports" sub="Your activity" />
            <ActionCard onClick={() => router.push("/feed")} icon={TrendingUp} title="Feed" sub="Campus live" />
            <ActionCard onClick={() => router.push("/security")} icon={Shield} title="Security" sub="Guard panel" />
          </div>
        </div>

        {/* NEW Features Section */}
        <div className="mb-8 fade-up" style={{animationDelay: "0.3s"}}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-px bg-sienna-500" />
              <span className="eyebrow text-sienna-500">New in v2</span>
            </div>
            <span className="text-xs text-ink-700/60">{NEW_FEATURES.length} added</span>
          </div>
          <div className="grid grid-cols-2 gap-3 stagger">
            {NEW_FEATURES.map((f) => (
              <NewFeatureCard
                key={f.path}
                onClick={() => router.push(f.path)}
                icon={f.icon}
                title={f.title}
                badge={f.badge}
              />
            ))}
          </div>
        </div>

        {/* Recent Reports */}
        <div className="fade-up" style={{animationDelay: "0.35s"}}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-px bg-ink-900/20" />
              <span className="eyebrow text-ink-900/60">Recent reports</span>
            </div>
            <button onClick={() => router.push("/feed")} className="text-xs font-semibold text-sienna-500 link-fancy">
              See all
            </button>
          </div>

          {recentReports.length === 0 ? (
            <div className="card-edit p-8 text-center">
              <Sparkles className="w-6 h-6 text-brass-500 mx-auto mb-2" />
              <p className="font-semibold text-ink-900 text-sm mb-1">All quiet on campus</p>
              <p className="text-xs text-ink-700/60">No reports yet. Be the first.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentReports.map((r) => <ReportRow key={r.id} report={r} />)}
            </div>
          )}
        </div>
      </main>

      {/* Floating action */}
      <button
        onClick={() => router.push("/report")}
        className="fixed bottom-6 right-6 w-14 h-14 bg-sienna-500 hover:bg-sienna-600 text-white rounded-full shadow-lift flex items-center justify-center transition-all hover:scale-110 pulse-ring z-30"
        title="Report a vehicle"
      >
        <Plus className="w-6 h-6" strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────
// New v2 features list
// ─────────────────────────────────────────
const NEW_FEATURES = [
  { path: "/predict",       icon: BarChart3,   title: "Predict Slots",    badge: "ML" },
  { path: "/analytics",     icon: TrendingUp,  title: "Analytics",        badge: "Live" },
  { path: "/zones",         icon: Building2,   title: "Zone Map",         badge: "Interactive" },
  { path: "/leaderboard",   icon: Trophy,      title: "Leaderboard",      badge: "Gamified" },
  { path: "/lookup",        icon: Search,      title: "Vehicle Lookup",   badge: "Anon" },
  { path: "/visitor-pass",  icon: QrCode,      title: "Visitor Pass",     badge: "QR" },
  { path: "/sql-playground",icon: Database,    title: "SQL Playground",   badge: "Demo" },
  { path: "/admin",         icon: Sparkles,    title: "Admin Panel",      badge: "SQL" },
];

// ─────────────────────────────────────────
// Sub components
// ─────────────────────────────────────────

function StatBlock({ num, label, accent }) {
  const colors = {
    sienna: "text-sienna-500",
    sage: "text-sage-500",
    brass: "text-brass-500",
  };
  return (
    <div className="card-edit p-4">
      <div className={`font-display text-3xl ${colors[accent]} mb-0.5`}>{num}</div>
      <div className="text-[10px] uppercase tracking-wider text-ink-700/60 font-bold">{label}</div>
    </div>
  );
}

function ActionCard({ onClick, icon: Icon, title, sub }) {
  return (
    <button onClick={onClick} className="card-edit p-4 text-left group">
      <Icon className="w-5 h-5 text-ink-900 mb-3" strokeWidth={1.5} />
      <div className="font-semibold text-ink-900 text-sm">{title}</div>
      <div className="text-xs text-ink-700/60 mt-0.5">{sub}</div>
    </button>
  );
}

function NewFeatureCard({ onClick, icon: Icon, title, badge }) {
  return (
    <button onClick={onClick} className="bg-ink-900 hover:bg-sienna-500 text-cream-50 rounded-xl p-4 text-left transition-all hover:scale-[1.02]">
      <div className="flex items-center justify-between mb-3">
        <Icon className="w-5 h-5 text-brass-400" strokeWidth={1.5} />
        <span className="text-[9px] uppercase tracking-wider bg-cream-50/10 px-1.5 py-0.5 rounded text-brass-400 font-bold">
          {badge}
        </span>
      </div>
      <div className="font-semibold text-sm">{title}</div>
    </button>
  );
}

function ReportRow({ report }) {
  const isResolved = report.status === "resolved";
  return (
    <div className="card-edit p-3 flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
        isResolved ? "bg-sage-50" : "bg-brass-50"
      }`}>
        {isResolved
          ? <CheckCircle className="w-4 h-4 text-sage-600" />
          : <Clock className="w-4 h-4 text-brass-600" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-mono text-sm font-bold tracking-wider text-ink-900">
          {report.reportedPlate || "Unknown"}
        </div>
        <div className="text-xs text-ink-700/60 flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {(report.location || "campus").replace(/_/g, " ")}
        </div>
      </div>
      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
        isResolved ? "bg-sage-50 text-sage-600" : "bg-brass-50 text-brass-600"
      }`}>
        {report.status || "pending"}
      </span>
    </div>
  );
}
