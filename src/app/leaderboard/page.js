"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trophy, Award, Medal, Star, TrendingUp } from "lucide-react";

export default function LeaderboardPage() {
  const router = useRouter();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) router.push("/login");

    fetch("/api/sql/leaderboard")
      .then(r => r.json())
      .then(d => {
        setLeaders(d.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  const rankIcons = [Trophy, Medal, Award];
  const rankColors = [
    { bg: "bg-brass-500", text: "text-cream-50" },
    { bg: "bg-ink-700", text: "text-cream-50" },
    { bg: "bg-sienna-500", text: "text-cream-50" },
  ];

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-3xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div>
            <h1 className="font-display text-xl text-ink-900">Leaderboard</h1>
            <p className="text-xs text-ink-700/70">Most active community members</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-3xl mx-auto">
        <div className="text-center mb-10 fade-up">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-brass-500 items-center justify-center mb-4">
            <Trophy className="w-8 h-8 text-cream-50" strokeWidth={1.5} />
          </div>
          <div className="eyebrow text-sienna-500 mb-2">Recognition · Community</div>
          <h2 className="headline-lg text-ink-900">Hall of <span className="italic text-gradient-warm">heroes.</span></h2>
          <p className="text-ink-700 mt-2 max-w-md mx-auto">
            Recognizing BNMIT members who keep our campus organized.
          </p>
        </div>

        {loading ? (
          <div className="text-center text-ink-700/60 py-12">Loading...</div>
        ) : leaders.length === 0 ? (
          <div className="card-edit p-10 text-center">
            <Star className="w-8 h-8 text-brass-500 mx-auto mb-3" />
            <p className="font-semibold text-ink-900 mb-1">No reports yet</p>
            <p className="text-sm text-ink-700/60">Be the first to climb the leaderboard.</p>
          </div>
        ) : (
          <>
            {/* Top 3 podium */}
            {leaders.length >= 3 && (
              <div className="grid grid-cols-3 gap-3 mb-8 fade-up" style={{animationDelay: "0.1s"}}>
                {/* 2nd place */}
                <Podium rank={2} user={leaders[1]} />
                {/* 1st place — taller */}
                <Podium rank={1} user={leaders[0]} tall />
                {/* 3rd place */}
                <Podium rank={3} user={leaders[2]} />
              </div>
            )}

            {/* Full list */}
            <div className="space-y-2 fade-up stagger" style={{animationDelay: "0.2s"}}>
              {leaders.map((u, i) => {
                const rank = i + 1;
                const Icon = rank <= 3 ? rankIcons[rank - 1] : null;
                const color = rank <= 3 ? rankColors[rank - 1] : null;
                return (
                  <div key={u.user_id || i} className="card-edit p-4 flex items-center gap-4 fade-up">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                      color ? `${color.bg} ${color.text}` : "bg-ink-900/5 text-ink-900"
                    }`}>
                      {Icon ? <Icon className="w-5 h-5" /> : `#${rank}`}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-ink-900 truncate">
                        {maskEmail(u.email || "anonymous")}
                      </div>
                      <div className="text-xs text-ink-700/60">
                        {u.dept_code || "BNMIT"} · {u.role_name || "student"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-2xl text-ink-900">{u.report_count || 0}</div>
                      <div className="text-[10px] uppercase tracking-wider text-ink-700/60 font-bold">reports</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* SQL info */}
        <div className="card-edit p-5 mt-8 fade-up" style={{animationDelay: "0.4s"}}>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-sienna-500" />
            <span className="eyebrow text-sienna-500">SQL Power</span>
          </div>
          <p className="text-sm text-ink-700 mb-2">
            This leaderboard runs the following live SQL query against the normalized 3NF schema:
          </p>
          <pre className="text-[10px] font-mono bg-ink-900/5 p-3 rounded overflow-x-auto text-ink-900">
{`SELECT u.email, u.full_name, r.role_name, d.dept_code,
       COUNT(rep.report_id) AS report_count
FROM users u
LEFT JOIN reports rep ON u.user_id = rep.reporter_user_id
LEFT JOIN roles r ON u.role_id = r.role_id
LEFT JOIN departments d ON u.dept_id = d.dept_id
GROUP BY u.user_id
ORDER BY report_count DESC LIMIT 20;`}
          </pre>
        </div>
      </main>
    </div>
  );
}

function Podium({ rank, user, tall }) {
  const colors = {
    1: { bg: "bg-brass-500", border: "border-brass-600" },
    2: { bg: "bg-ink-700", border: "border-ink-900" },
    3: { bg: "bg-sienna-500", border: "border-sienna-600" },
  };
  const c = colors[rank];
  return (
    <div className="flex flex-col items-center">
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-ink-700 to-ink-900 mb-2" />
      <div className="text-xs font-semibold text-ink-900 text-center truncate w-full mb-1">
        {maskEmail(user.email || "")}
      </div>
      <div className="text-xs text-ink-700/60 mb-2">{user.report_count || 0} reports</div>
      <div className={`${c.bg} ${tall ? "h-24" : "h-16"} w-full rounded-t-lg flex items-center justify-center text-cream-50 font-display text-3xl`}>
        {rank}
      </div>
    </div>
  );
}

function maskEmail(email) {
  if (!email) return "Anonymous";
  const [name, domain] = email.split("@");
  if (!domain) return email;
  return `${name.slice(0, 3)}***@${domain}`;
}
