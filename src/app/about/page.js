"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft, Database, Code, Sparkles, GraduationCap, CheckCircle,
} from "lucide-react";
import Logo from "@/components/Logo";

export default function AboutPage() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-3xl mx-auto">
          <button onClick={() => router.back()} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div>
            <h1 className="font-display text-xl text-ink-900">About</h1>
            <p className="text-xs text-ink-700/70">The project, the team, the why</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-3xl mx-auto space-y-6">
        <div className="text-center pt-4 pb-2 fade-up">
          <Logo size={64} className="mx-auto mb-4" />
          <div className="eyebrow text-sienna-500 mb-2">Vol. 1 · Edition v2.0</div>
          <h1 className="headline-lg text-ink-900">BNMIT <span className="italic text-gradient-warm">SmartPark.</span></h1>
          <p className="text-ink-700 mt-3 max-w-md mx-auto">
            A Database Management Systems Open-Ended Project for BNM Institute of Technology.
          </p>
        </div>

        <div className="card-edit p-6 fade-up" style={{animationDelay: "0.1s"}}>
          <div className="eyebrow text-ink-900/60 mb-3">Mission</div>
          <p className="text-ink-900 leading-relaxed">
            Every day at BNMIT, students and staff face the same parking problems — blocked exits,
            wrong-zone parking, double-parked cars. We built SmartPark to solve this using technology
            students actually want to use.
          </p>
        </div>

        <div className="card-edit p-6 fade-up" style={{animationDelay: "0.15s"}}>
          <h2 className="font-display text-2xl text-ink-900 mb-4 flex items-center gap-2">
            <Code className="w-5 h-5 text-sienna-500" /> Technology Stack
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { emoji: "△", name: "Next.js 16", desc: "Frontend framework" },
              { emoji: "≈", name: "Tailwind CSS", desc: "Styling system" },
              { emoji: "✦", name: "Firebase", desc: "NoSQL + Auth" },
              { emoji: "◇", name: "MySQL", desc: "SQL (3NF)" },
              { emoji: "◉", name: "Tesseract.js", desc: "AI / OCR" },
              { emoji: "▲", name: "Vercel", desc: "Hosting" },
            ].map((t, i) => (
              <div key={i} className="bg-cream-50 rounded-xl p-3 flex items-center gap-3">
                <div className="text-2xl text-sienna-500 font-display">{t.emoji}</div>
                <div>
                  <div className="font-semibold text-ink-900 text-sm">{t.name}</div>
                  <div className="text-xs text-ink-700/60">{t.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-edit p-6 fade-up" style={{animationDelay: "0.2s"}}>
          <h2 className="font-display text-2xl text-ink-900 mb-3 flex items-center gap-2">
            <Database className="w-5 h-5 text-sienna-500" /> Hybrid Architecture
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed mb-4">
            We integrate <strong>both SQL and NoSQL databases</strong> as required by the DBMS Lab curriculum.
          </p>
          <div className="space-y-3">
            <div className="bg-ink-900/5 border border-ink-900/10 rounded-xl p-4">
              <div className="font-semibold text-ink-900 text-sm mb-1">MySQL (3NF Normalized)</div>
              <ul className="text-xs text-ink-700 space-y-0.5">
                <li>· 9 tables, all in Third Normal Form</li>
                <li>· Foreign keys for referential integrity</li>
                <li>· 3 views + 2 stored procedures + 2 triggers</li>
                <li>· Master records and analytics</li>
              </ul>
            </div>
            <div className="bg-brass-50 border border-brass-200 rounded-xl p-4">
              <div className="font-semibold text-brass-700 text-sm mb-1">Firestore (NoSQL)</div>
              <ul className="text-xs text-ink-700 space-y-0.5">
                <li>· Real-time WebSocket updates</li>
                <li>· Email magic link authentication</li>
                <li>· Live notifications and feeds</li>
                <li>· Auto-syncs to MySQL via API</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="card-edit p-6 fade-up bg-ink-900 text-cream-50" style={{animationDelay: "0.25s"}}>
          <h2 className="font-display text-2xl mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brass-400" /> AI/ML Integration
          </h2>
          <p className="text-sm text-cream-50/80 leading-relaxed mb-3">
            Tesseract.js OCR with custom image preprocessing (2-3x better accuracy)
            plus a predictive ML model for parking availability.
          </p>
          <div className="text-xs bg-cream-50/10 rounded-lg p-3 font-mono text-brass-400">
            Camera → Preprocess → Tesseract OCR → Regex Match → Plate
          </div>
        </div>

        <div className="card-edit p-6 fade-up" style={{animationDelay: "0.3s"}}>
          <h2 className="font-display text-2xl text-ink-900 mb-3">Societal Impact</h2>
          <ul className="space-y-2 text-sm text-ink-700">
            {[
              "Reduces interpersonal conflict via anonymous reporting",
              "Saves security guards' time with centralized dashboard",
              "Speeds up emergency vehicle access",
              "Promotes campus discipline through community accountability",
              "Provides data to identify chronic problem zones",
              "Demonstrably scalable to other Indian campuses",
            ].map((p, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-sage-500 mt-0.5 flex-shrink-0" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-center pt-4 pb-8 fade-up" style={{animationDelay: "0.35s"}}>
          <GraduationCap className="w-8 h-8 text-sienna-500 mx-auto mb-2" />
          <div className="font-display text-xl text-ink-900">Built by BNMIT Students</div>
          <p className="text-sm text-ink-700/60 mt-1">
            Database Management Systems Lab · Open Ended Project
          </p>
          <p className="text-xs text-ink-700/40 mt-3">
            BNM Institute of Technology · Bengaluru · 2026
          </p>
        </div>
      </main>
    </div>
  );
}
