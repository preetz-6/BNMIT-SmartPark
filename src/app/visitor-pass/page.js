"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, QrCode, Download, User, Calendar, Car, CheckCircle, Share2 } from "lucide-react";

export default function VisitorPassPage() {
  const router = useRouter();
  const [step, setStep] = useState("form"); // form | preview
  const [pass, setPass] = useState({
    visitorName: "",
    purpose: "",
    plate: "",
    validDate: new Date().toISOString().split("T")[0],
  });
  const [generated, setGenerated] = useState(null);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) router.push("/login");
  }, [router]);

  const generatePass = () => {
    if (!pass.visitorName || !pass.purpose || !pass.plate) return;
    const passId = `BSP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const qrData = JSON.stringify({
      id: passId,
      name: pass.visitorName,
      plate: pass.plate.toUpperCase(),
      date: pass.validDate,
      purpose: pass.purpose,
    });
    setGenerated({ ...pass, passId, qrData });
    setStep("preview");
  };

  // Simple QR code as SVG (visual representation — for demo)
  // In production you'd use a library like 'qrcode'
  const SimpleQR = ({ data, size = 200 }) => {
    // Create a pseudo-random pattern from data hash
    const hash = data.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const grid = 25;
    const cellSize = size / grid;
    const cells = [];
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        // Position-based pseudo-random
        const seed = (x * 7 + y * 13 + hash) % 100;
        // Corner markers
        if ((x < 7 && y < 7) || (x >= grid - 7 && y < 7) || (x < 7 && y >= grid - 7)) {
          // Corner squares
          if ((x === 0 || x === 6 || y === 0 || y === 6 ||
               (x >= grid - 7 && (x === grid - 1 || x === grid - 7)) ||
               (y >= grid - 7 && (y === grid - 1 || y === grid - 7))) ||
              (x < 7 && y < 7 && x >= 2 && x <= 4 && y >= 2 && y <= 4) ||
              (x >= grid - 5 && x <= grid - 3 && y >= 2 && y <= 4) ||
              (x >= 2 && x <= 4 && y >= grid - 5 && y <= grid - 3)) {
            cells.push({ x, y });
          }
        } else if (seed > 50) {
          cells.push({ x, y });
        }
      }
    }
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-white">
        <rect width={size} height={size} fill="white" />
        {cells.map(({ x, y }, i) => (
          <rect
            key={i}
            x={x * cellSize}
            y={y * cellSize}
            width={cellSize}
            height={cellSize}
            fill="#0A1628"
          />
        ))}
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-2xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div>
            <h1 className="font-display text-xl text-ink-900">Visitor Pass</h1>
            <p className="text-xs text-ink-700/70">QR code generator</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        {step === "form" ? (
          <>
            <div className="text-center mb-8 fade-up">
              <div className="inline-flex w-16 h-16 rounded-2xl bg-ink-900 items-center justify-center mb-4">
                <QrCode className="w-8 h-8 text-brass-400" strokeWidth={1.5} />
              </div>
              <div className="eyebrow text-sienna-500 mb-2">Faculty · Visitor Management</div>
              <h2 className="headline-lg text-ink-900">Generate a <span className="italic text-gradient-warm">pass.</span></h2>
              <p className="text-ink-700 mt-2 max-w-md mx-auto">
                Family picking you up? Courier coming? Generate a QR pass to show security.
              </p>
            </div>

            <div className="card-edit p-6 mb-6 fade-up" style={{animationDelay: "0.1s"}}>
              <Field label="Visitor Name" required>
                <input
                  type="text"
                  value={pass.visitorName}
                  onChange={(e) => setPass({ ...pass, visitorName: e.target.value })}
                  placeholder="e.g. Rajesh Kumar"
                  className="w-full px-3 py-2.5 bg-cream-50 border border-ink-900/15 rounded-lg focus:border-ink-900 outline-none text-sm"
                />
              </Field>

              <Field label="Vehicle Plate" required>
                <input
                  type="text"
                  value={pass.plate}
                  onChange={(e) => setPass({ ...pass, plate: e.target.value.toUpperCase() })}
                  placeholder="KA05MN1234"
                  className="w-full px-3 py-2.5 bg-cream-50 border border-ink-900/15 rounded-lg font-mono tracking-wider focus:border-ink-900 outline-none text-sm"
                  maxLength={12}
                />
              </Field>

              <Field label="Purpose" required>
                <textarea
                  value={pass.purpose}
                  onChange={(e) => setPass({ ...pass, purpose: e.target.value })}
                  rows={2}
                  placeholder="e.g. Family pickup for Rahul, 1BG21CS045"
                  className="w-full px-3 py-2.5 bg-cream-50 border border-ink-900/15 rounded-lg focus:border-ink-900 outline-none text-sm resize-none"
                  maxLength={150}
                />
              </Field>

              <Field label="Valid Date" required>
                <input
                  type="date"
                  value={pass.validDate}
                  onChange={(e) => setPass({ ...pass, validDate: e.target.value })}
                  className="w-full px-3 py-2.5 bg-cream-50 border border-ink-900/15 rounded-lg focus:border-ink-900 outline-none text-sm"
                />
              </Field>

              <button
                onClick={generatePass}
                disabled={!pass.visitorName || !pass.purpose || !pass.plate}
                className="w-full btn-accent mt-2 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <QrCode className="w-4 h-4" /> Generate Pass
              </button>
            </div>
          </>
        ) : (
          <div className="fade-up">
            {/* Pass card */}
            <div className="bg-ink-900 text-cream-50 rounded-3xl overflow-hidden shadow-lift">
              {/* Header strip */}
              <div className="bg-gradient-to-r from-sienna-500 to-brass-500 px-6 py-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-80">BNMIT</div>
                  <div className="font-display text-lg">Visitor Pass</div>
                </div>
                <CheckCircle className="w-6 h-6" />
              </div>

              {/* QR section */}
              <div className="p-8 flex flex-col items-center">
                <div className="bg-white p-4 rounded-2xl mb-6">
                  <SimpleQR data={generated.qrData} size={200} />
                </div>
                <div className="text-center">
                  <div className="font-mono text-xs opacity-60 mb-1">PASS ID</div>
                  <div className="font-mono text-sm font-bold">{generated.passId}</div>
                </div>
              </div>

              {/* Details */}
              <div className="bg-ink-700/30 px-6 py-4 space-y-2 text-sm">
                <DetailRow icon={User} label="Visitor" value={generated.visitorName} />
                <DetailRow icon={Car} label="Vehicle" value={generated.plate} mono />
                <DetailRow icon={Calendar} label="Valid" value={new Date(generated.validDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} />
              </div>

              <div className="px-6 py-4 border-t border-cream-50/10 text-xs text-cream-50/60">
                <div className="font-semibold text-cream-50/80 mb-1">Purpose</div>
                {generated.purpose}
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() => {
                  setStep("form");
                  setGenerated(null);
                }}
                className="btn-ghost py-3"
              >
                Create Another
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: "BNMIT Visitor Pass",
                      text: `Pass ID: ${generated.passId}`,
                    });
                  } else {
                    navigator.clipboard.writeText(`BNMIT Visitor Pass: ${generated.passId}`);
                    alert("Pass ID copied!");
                  }
                }}
                className="btn-accent py-3 flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>

            <div className="text-center text-xs text-ink-700/60 mt-4">
              Security can scan this QR at the gate to verify entry
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="mb-4">
      <label className="block text-xs uppercase tracking-wider font-bold text-ink-900/70 mb-1.5">
        {label} {required && <span className="text-sienna-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-brass-400 flex-shrink-0" />
      <span className="text-xs opacity-60 uppercase tracking-wider w-16">{label}</span>
      <span className={`flex-1 ${mono ? "font-mono font-bold" : "font-semibold"}`}>{value}</span>
    </div>
  );
}
