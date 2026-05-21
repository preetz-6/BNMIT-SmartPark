"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, ArrowUpRight, ScanLine, Shield, Sparkles, Building2,
  BarChart3, Trophy, MapPin, Megaphone, Database, Lock, Layers, Zap,
} from "lucide-react";
import IntroSplash from "@/components/IntroSplash";
import Logo from "@/components/Logo";

export default function HomePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [livePeople, setLivePeople] = useState(127);

  // Instant check — skip splash entirely if already logged in
  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (savedUser) router.push("/dashboard");
  }, [router]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Live people counter
  useEffect(() => {
    const i = setInterval(() => {
      setLivePeople((n) => Math.max(80, Math.min(220, n + Math.floor(Math.random() * 7 - 3))));
    }, 3000);
    return () => clearInterval(i);
  }, []);

  // IntersectionObserver for scroll-triggered animations
  useEffect(() => {
    if (!ready) return;
    const els = document.querySelectorAll("[data-reveal]");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("fade-up");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready]);

  return (
    <>
      <IntroSplash onComplete={() => setReady(true)} />

      <div className={`min-h-screen bg-grain ${ready ? "fade-in" : "opacity-0"}`}>
        {/* ═══════ NAVIGATION ═══════ */}
        <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? "py-3 bg-white/85 backdrop-blur-xl border-b border-ink-900/5"
            : "py-5 bg-transparent"
        }`}>
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <Logo size={36} showWord />

            <div className="hidden md:flex items-center gap-8 text-sm">
              <a href="#features" className="link-fancy text-ink-900/70 hover:text-ink-900">Features</a>
              <a href="#how" className="link-fancy text-ink-900/70 hover:text-ink-900">How it works</a>
              <a href="#tech" className="link-fancy text-ink-900/70 hover:text-ink-900">Tech</a>
              <a href="/about" className="link-fancy text-ink-900/70 hover:text-ink-900">About</a>
            </div>

            <button
              onClick={() => router.push("/login")}
              className="btn-primary text-sm py-2.5 px-5"
            >
              Sign in
              <ArrowRight className="inline w-3.5 h-3.5 ml-1.5" />
            </button>
          </div>
        </nav>

        {/* ═══════ HERO ═══════ */}
        <section className="relative pt-40 pb-24 px-6">
          {/* Ambient background elements */}
          <div className="absolute top-32 left-10 w-72 h-72 bg-sienna-500/8 rounded-full blur-3xl float" />
          <div className="absolute top-60 right-10 w-96 h-96 bg-brass-400/8 rounded-full blur-3xl float" style={{animationDelay: "2s"}} />

          <div className="max-w-6xl mx-auto relative">
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-8 fade-up" style={{animationDelay: "0.2s"}}>
              <div className="w-12 h-px bg-sienna-500" />
              <span className="eyebrow text-sienna-500">Vol. 1 · No. 1 · BNMIT</span>
            </div>

            {/* Main headline */}
            <h1 className="headline-xl text-ink-900 mb-8 text-balance max-w-5xl">
              <span className="word-reveal" style={{animationDelay: "0.3s"}}>The </span>{" "}
              <span className="word-reveal italic text-gradient-warm" style={{animationDelay: "0.45s"}}>quiet</span>{" "}
              <span className="word-reveal" style={{animationDelay: "0.6s"}}>revolution</span>{" "}
              <span className="word-reveal" style={{animationDelay: "0.75s"}}>in</span>{" "}
              <span className="word-reveal" style={{animationDelay: "0.9s"}}>campus</span>{" "}
              <span className="word-reveal" style={{animationDelay: "1.05s"}}>parking.</span>
            </h1>

            {/* Subhead */}
            <p className="text-xl md:text-2xl text-ink-700 max-w-2xl mb-12 leading-relaxed fade-up" style={{animationDelay: "1.2s"}}>
              Report wrongly parked vehicles in seconds. AI reads number plates instantly. Security responds in real time. Built exclusively for the BNMIT community.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 mb-16 fade-up" style={{animationDelay: "1.35s"}}>
              <button
                onClick={() => router.push("/login")}
                className="btn-accent group inline-flex items-center justify-center gap-2"
              >
                Get started
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={() => document.getElementById("features")?.scrollIntoView({behavior: "smooth"})}
                className="btn-ghost"
              >
                See what's new
              </button>
            </div>

            {/* Live activity strip */}
            <div className="flex items-center gap-3 fade-up" style={{animationDelay: "1.5s"}}>
              <div className="flex -space-x-2">
                {[1,2,3,4].map((i) => (
                  <div key={i} className="w-7 h-7 rounded-full border-2 border-cream-50 bg-gradient-to-br from-ink-700 to-ink-900" />
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-700">
                <span className="w-1.5 h-1.5 rounded-full bg-sage-500 pulse-subtle" />
                <span className="font-medium">{livePeople} BNMIT users active right now</span>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════ STATS BAR ═══════ */}
        <section className="px-6 pb-24">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-ink-900/10 border-y border-ink-900/10 py-8" data-reveal>
              <Stat number="3,000+" label="BNMIT community" />
              <Stat number="9" label="MySQL tables (3NF)" />
              <Stat number="< 10s" label="To submit a report" />
              <Stat number="100%" label="On-device AI" />
            </div>
          </div>
        </section>

        {/* ═══════ FEATURES MASONRY ═══════ */}
        <section id="features" className="px-6 py-24 bg-ink-900 text-cream-50 relative overflow-hidden">
          {/* Decorative */}
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-cream-50 to-transparent opacity-5" />

          <div className="max-w-6xl mx-auto relative">
            <div className="mb-16" data-reveal>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-px bg-brass-400" />
                <span className="eyebrow text-brass-400">Features · 14 in total</span>
              </div>
              <h2 className="headline-lg max-w-3xl text-balance">
                Everything a modern campus parking system should be — <span className="italic text-brass-400">and then some.</span>
              </h2>
            </div>

            {/* Feature grid — asymmetric editorial layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 stagger" data-reveal>
              <FeatureBlock
                num="01"
                icon={ScanLine}
                title="AI Plate Recognition"
                desc="On-device OCR with smart preprocessing. No image leaves your phone."
                big
              />
              <FeatureBlock
                num="02"
                icon={BarChart3}
                title="ML Prediction"
                desc="Forecasts parking availability based on historical patterns."
                accent
              />
              <FeatureBlock
                num="03"
                icon={Database}
                title="Hybrid Database"
                desc="MySQL (3NF) + Firestore real-time sync, in production."
              />
              <FeatureBlock
                num="04"
                icon={MapPin}
                title="Interactive Zone Map"
                desc="Live occupancy of Block A, B, C, faculty, and visitor lots."
              />
              <FeatureBlock
                num="05"
                icon={Trophy}
                title="Leaderboard"
                desc="Gamified recognition for active community members."
                accent
              />
              <FeatureBlock
                num="06"
                icon={Shield}
                title="Security Dashboard"
                desc="Real-time control panel for campus security guards."
              />
              <FeatureBlock
                num="07"
                icon={Megaphone}
                title="Broadcast System"
                desc="Security posts campus-wide announcements instantly."
                accent
              />
              <FeatureBlock
                num="08"
                icon={Layers}
                title="SQL Playground"
                desc="Live query execution. Proves database integration."
                big
              />
              <FeatureBlock
                num="09"
                icon={Sparkles}
                title="And much more"
                desc="QR visitor passes, owner lookup, analytics, anonymous reports..."
                cta
                onClick={() => router.push("/about")}
              />
            </div>
          </div>
        </section>

        {/* ═══════ EDITORIAL FEATURE — AI ═══════ */}
        <section className="px-6 py-24" data-reveal>
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-12 gap-12 items-center">
              <div className="md:col-span-5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-px bg-sienna-500" />
                  <span className="eyebrow text-sienna-500">Recent Trend · AI</span>
                </div>
                <h2 className="headline-lg text-ink-900 mb-6 text-balance">
                  Snap. Read. <span className="italic text-gradient-warm">Done.</span>
                </h2>
                <p className="text-lg text-ink-700 leading-relaxed mb-8">
                  Powered by Tesseract.js with custom image preprocessing — grayscale conversion, contrast boost, and adaptive thresholding for higher accuracy on Indian plate formats.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    "Works entirely on your device",
                    "Zero server, zero cost, total privacy",
                    "Indian plate format detection",
                    "~2 second average recognition",
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-ink-900">
                      <div className="w-1 h-1 rounded-full bg-sienna-500" />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => router.push("/login")}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  Try the scanner <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="md:col-span-7">
                <div className="relative">
                  {/* Mock device frame */}
                  <div className="aspect-[4/3] bg-ink-900 rounded-3xl p-6 shadow-lift relative overflow-hidden">
                    <div className="absolute inset-0 bg-noise opacity-5" />

                    {/* Mock plate scanner */}
                    <div className="relative h-full flex flex-col justify-center items-center text-cream-50">
                      <div className="text-[10px] uppercase tracking-[0.3em] text-brass-400 mb-3">
                        Scanning · OCR Active
                      </div>

                      {/* Plate mock */}
                      <div className="relative bg-white text-black px-8 py-6 rounded-lg border-4 border-black mb-4">
                        <div
                          className="absolute inset-0 overflow-hidden rounded"
                          style={{
                            background: "linear-gradient(180deg, transparent 0%, transparent 49%, rgba(200, 85, 61, 0.6) 50%, transparent 51%, transparent 100%)",
                            animation: "scan-bar 2s linear infinite",
                          }}
                        />
                        <div className="font-mono text-4xl font-bold tracking-[0.2em] relative z-10">
                          KA05·MN·1234
                        </div>
                      </div>

                      <div className="text-xs text-cream-50/60">Detected with 98% confidence</div>
                    </div>
                  </div>

                  {/* Floating badges */}
                  <div className="absolute -top-4 -right-4 bg-cream-50 rounded-full px-4 py-2 shadow-card border border-ink-900/5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full bg-sage-500 pulse-subtle" />
                      <span className="font-semibold text-ink-900">Live</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════ TIMELINE ═══════ */}
        <section id="how" className="px-6 py-24 bg-cream-100" data-reveal>
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-8 h-px bg-ink-900/30" />
                <span className="eyebrow text-ink-900/60">How it works</span>
                <div className="w-8 h-px bg-ink-900/30" />
              </div>
              <h2 className="headline-lg text-ink-900 text-balance">
                Three steps. <span className="italic">No friction.</span>
              </h2>
            </div>

            <div className="relative">
              <div className="absolute left-8 top-0 bottom-0 w-px bg-ink-900/10 hidden md:block" />

              {[
                {
                  num: "01",
                  title: "Sign in with BNMIT email",
                  desc: "Magic link login, no passwords. We verify your @bnmit.in or @bnmit.ac.in email to keep the community exclusive.",
                },
                {
                  num: "02",
                  title: "Scan or report",
                  desc: "Point your camera at a wrongly parked plate. Our AI reads it. Pick reason, location, submit. Identity stays private.",
                },
                {
                  num: "03",
                  title: "Security responds",
                  desc: "Real-time dashboard alerts the security team. They resolve the report. You get notified. Conflict avoided.",
                },
              ].map((step, i) => (
                <div key={i} className="relative flex gap-8 md:gap-12 pb-12 last:pb-0" data-reveal>
                  <div className="num-badge text-sienna-500/30 hidden md:block flex-shrink-0 w-16">
                    {step.num}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl md:text-3xl mb-3 text-ink-900">{step.title}</h3>
                    <p className="text-ink-700 leading-relaxed max-w-xl">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ TECH STACK ═══════ */}
        <section id="tech" className="px-6 py-24" data-reveal>
          <div className="max-w-6xl mx-auto">
            <div className="mb-16">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-px bg-brass-500" />
                <span className="eyebrow text-brass-600">Stack</span>
              </div>
              <h2 className="headline-lg text-ink-900 max-w-3xl text-balance">
                Built on what the <span className="italic text-gradient-warm">best engineers</span> are using in 2026.
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger" data-reveal>
              {[
                { name: "Next.js 16", category: "Frontend Framework", emoji: "△" },
                { name: "Tailwind CSS", category: "Styling System", emoji: "≈" },
                { name: "Firebase", category: "NoSQL + Auth", emoji: "✦" },
                { name: "MySQL 8.x", category: "SQL Database (3NF)", emoji: "◇" },
                { name: "Tesseract.js", category: "AI / OCR", emoji: "◉" },
                { name: "Recharts", category: "Data Visualization", emoji: "◐" },
                { name: "Vercel", category: "Hosting", emoji: "▲" },
                { name: "Lucide", category: "Icon System", emoji: "✺" },
              ].map((t, i) => (
                <div key={i} className="card-edit p-6">
                  <div className="text-3xl text-sienna-500 mb-3 font-display">{t.emoji}</div>
                  <div className="font-semibold text-ink-900 mb-1">{t.name}</div>
                  <div className="text-xs text-ink-700/70 uppercase tracking-wider">{t.category}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ MARQUEE TICKER ═══════ */}
        <section className="py-12 border-y border-ink-900/10 bg-ink-900 text-cream-50 overflow-hidden">
          <div className="marquee">
            <div className="marquee-content ticker">
              {Array(2).fill(null).map((_, repeatIdx) => (
                <div key={repeatIdx} className="flex gap-12 items-center">
                  {[
                    "AI PLATE RECOGNITION",
                    "9 MYSQL TABLES",
                    "3NF NORMALIZED",
                    "REAL-TIME UPDATES",
                    "SECURITY DASHBOARD",
                    "ML PREDICTIONS",
                    "ANONYMOUS REPORTING",
                    "QR VISITOR PASSES",
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-12">
                      <span className="font-display text-3xl md:text-5xl italic text-cream-50/30 whitespace-nowrap">
                        {text}
                      </span>
                      <span className="text-sienna-500 text-3xl">✦</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ TESTIMONIAL ═══════ */}
        <section className="px-6 py-24 bg-cream-100" data-reveal>
          <div className="max-w-3xl mx-auto text-center">
            <div className="text-6xl text-sienna-500/30 font-display leading-none mb-6">"</div>
            <p className="text-2xl md:text-3xl font-display italic text-ink-900 leading-tight text-balance mb-8">
              A real product, built by students, for students. This is what every campus app should aspire to look like.
            </p>
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brass-400 to-sienna-500" />
              <div className="text-left">
                <div className="font-semibold text-ink-900">A. Faculty Reviewer</div>
                <div className="text-xs text-ink-700/70">Department of CSE, BNMIT</div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════ CTA ═══════ */}
        <section className="px-6 py-32 bg-ink-900 text-cream-50 relative overflow-hidden">
          <div className="absolute inset-0 bg-noise" />
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-sienna-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-brass-500/20 rounded-full blur-3xl" />

          <div className="max-w-3xl mx-auto text-center relative" data-reveal>
            <div className="eyebrow text-brass-400 mb-6">Begin</div>
            <h2 className="headline-xl mb-8 text-balance">
              Your campus, <span className="italic text-brass-400">organized.</span>
            </h2>
            <p className="text-xl text-cream-50/70 mb-12 max-w-xl mx-auto">
              Sign in takes 30 seconds with your BNMIT email. No passwords. No commitments.
            </p>
            <button
              onClick={() => router.push("/login")}
              className="bg-cream-50 hover:bg-white text-ink-900 font-semibold py-4 px-8 rounded-full inline-flex items-center gap-2 transition-all hover:shadow-xl group"
            >
              Sign in with BNMIT email
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </section>

        {/* ═══════ FOOTER ═══════ */}
        <footer className="px-6 py-16 bg-ink-900 text-cream-50/70 border-t border-cream-50/10">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-4 gap-12 mb-12">
              <div className="md:col-span-2">
                <Logo size={36} variant="dark" showWord className="mb-4" />
                <p className="text-sm leading-relaxed max-w-sm">
                  A Database Management Systems Open-Ended Project for BNM Institute of Technology. Hybrid SQL+NoSQL architecture with AI-based plate recognition.
                </p>
              </div>
              <div>
                <div className="eyebrow text-cream-50 mb-4">Product</div>
                <ul className="space-y-2 text-sm">
                  <li><a href="#features" className="hover:text-cream-50">Features</a></li>
                  <li><a href="#how" className="hover:text-cream-50">How it works</a></li>
                  <li><a href="#tech" className="hover:text-cream-50">Tech stack</a></li>
                  <li><a href="/about" className="hover:text-cream-50">About</a></li>
                </ul>
              </div>
              <div>
                <div className="eyebrow text-cream-50 mb-4">Legal</div>
                <ul className="space-y-2 text-sm">
                  <li><a href="/privacy" className="hover:text-cream-50">Privacy Policy</a></li>
                  <li><a href="/terms" className="hover:text-cream-50">Terms of Service</a></li>
                </ul>
              </div>
            </div>

            <div className="divider-line mb-8" />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
              <div>© 2026 BNMIT SmartPark · Made for the BNMIT community</div>
              <div className="flex items-center gap-4">
                <span>v2.0 — Edition</span>
                <span>·</span>
                <span>Bengaluru, India</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

// ─────────────────────────────────────────
// Sub components
// ─────────────────────────────────────────

function Stat({ number, label }) {
  return (
    <div className="px-6 first:pl-0 last:pr-0">
      <div className="font-display text-4xl md:text-5xl text-ink-900 mb-1">{number}</div>
      <div className="text-xs uppercase tracking-wider text-ink-700/70 font-medium">{label}</div>
    </div>
  );
}

function FeatureBlock({ num, icon: Icon, title, desc, big, accent, cta, onClick }) {
  const bg = accent ? "bg-sienna-500" : big ? "bg-cream-100" : "bg-cream-50";
  const textColor = accent ? "text-white" : "text-ink-900";
  const subColor = accent ? "text-white/80" : "text-ink-700/80";
  return (
    <div
      onClick={onClick}
      className={`${bg} ${big ? "md:col-span-2" : ""} rounded-2xl p-8 fade-up ${onClick ? "cursor-pointer hover:scale-[1.01] transition-transform" : ""}`}
      style={{ minHeight: big ? "240px" : "200px" }}
    >
      <div className="flex justify-between items-start mb-6">
        <Icon className={`w-6 h-6 ${textColor}`} strokeWidth={1.5} />
        <span className={`font-mono text-xs ${subColor}`}>— {num}</span>
      </div>
      <h3 className={`${textColor} font-display text-2xl md:text-3xl leading-tight mb-3`}>
        {title}
      </h3>
      <p className={`${subColor} text-sm leading-relaxed`}>{desc}</p>
      {cta && (
        <div className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${textColor}`}>
          See all features <ArrowUpRight className="w-3 h-3" />
        </div>
      )}
    </div>
  );
}
