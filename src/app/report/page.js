"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { collection, addDoc, doc, updateDoc, increment, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Car, ArrowLeft, AlertCircle, CheckCircle, Loader2, AlertTriangle,
  Ban, Layers, Siren, Construction, MapPin, ScanLine, Sparkles,
} from "lucide-react";

function ReportContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledPlate = searchParams.get("plate") || "";

  const [user, setUser] = useState(null);
  const [plate, setPlate] = useState(prefilledPlate);
  const [reason, setReason] = useState("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) { router.push("/login"); return; }
    setUser(JSON.parse(savedUser));
  }, [router]);

  const reasons = [
    { id: "blocking_exit",  label: "Blocking Exit",  icon: Ban,           desc: "Vehicle blocking gate/path" },
    { id: "wrong_zone",     label: "Wrong Zone",     icon: AlertTriangle, desc: "In faculty/visitor area" },
    { id: "no_permit",      label: "No Permit",      icon: Construction,  desc: "Outsider without pass" },
    { id: "double_parked",  label: "Double Parked",  icon: Layers,        desc: "Next to another car" },
    { id: "emergency",      label: "Emergency",      icon: Siren,         desc: "Urgent — needs action" },
  ];

  const locations = [
    { id: "block_a",     label: "Block A" },
    { id: "block_b",     label: "Block B" },
    { id: "block_c",     label: "Block C" },
    { id: "main_gate",   label: "Main Gate" },
    { id: "visitor_lot", label: "Visitor Lot" },
    { id: "faculty_lot", label: "Faculty Lot" },
  ];

  const locToCode = (loc) => ({
    block_a: "BLK_A", block_b: "BLK_B", block_c: "BLK_C",
    main_gate: "MAIN_GT", visitor_lot: "VIS_LOT", faculty_lot: "FAC_LOT",
  })[loc] || "BLK_A";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const cleanPlate = plate.trim().toUpperCase().replace(/\s+/g, "");
    if (cleanPlate.length < 4) { setError("Enter a valid plate (at least 4 chars)"); return; }
    if (!reason) { setError("Select a reason"); return; }
    if (!location) { setError("Select a location"); return; }

    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, "reports"), {
        reportedPlate: cleanPlate,
        reporterEmail: user.email,
        reporterUid: user.uid,
        reason, location,
        note: note.trim(),
        status: "pending",
        timestamp: serverTimestamp(),
      });

      try {
        await fetch("/api/sql/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firestore_id: docRef.id,
            reported_plate: cleanPlate,
            reporter_firebase_uid: user.uid,
            reason_code: reason,
            zone_code: locToCode(location),
            note: note.trim(),
          }),
        });
      } catch (e) { console.warn(e); }

      try {
        await updateDoc(doc(db, "users", user.uid), { reportsCount: increment(1) });
      } catch (err) { console.warn(err); }

      setSuccess(true);
    } catch (err) {
      setError("Could not submit. Try again.");
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-grain px-6 py-8">
        <div className="max-w-md mx-auto pt-8 text-center fade-up">
          <div className="inline-flex w-24 h-24 bg-sage-500 rounded-3xl items-center justify-center mb-6 shadow-lift">
            <CheckCircle className="w-12 h-12 text-cream-50" strokeWidth={1.5} />
          </div>
          <div className="eyebrow text-sage-600 mb-2">Submitted</div>
          <h1 className="headline-lg text-ink-900 mb-3">Report sent.</h1>
          <p className="text-ink-700 mb-8">Campus security has been notified.</p>

          <div className="card-edit p-5 mb-6 text-left">
            <div className="eyebrow text-ink-900/60 mb-1">Reported Vehicle</div>
            <div className="font-mono font-bold text-2xl text-ink-900 tracking-wider mb-4">{plate.toUpperCase()}</div>
            <div className="border-t border-ink-900/10 pt-3 space-y-2 text-sm">
              <DetailRow label="Reason" value={reasons.find(r => r.id === reason)?.label} />
              <DetailRow label="Location" value={locations.find(l => l.id === location)?.label} />
              <DetailRow label="Status">
                <span className="bg-brass-50 text-brass-600 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Pending</span>
              </DetailRow>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => {
              setPlate(""); setReason(""); setLocation(""); setNote("");
              setSuccess(false); setSubmitting(false);
            }} className="flex-1 btn-ghost py-3">
              Report Another
            </button>
            <button onClick={() => router.push("/dashboard")} className="flex-1 btn-accent py-3">
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grain pb-8">
      <header className="sticky top-0 z-20 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-3 max-w-2xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div className="flex-1">
            <h1 className="font-display text-xl text-ink-900">Report a Vehicle</h1>
            <p className="text-xs text-ink-700/70">Help keep BNMIT organized</p>
          </div>
          <button
            onClick={() => router.push(`/scan?return=/report`)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-ink-900 text-cream-50 rounded-full text-xs font-semibold hover:bg-sienna-500 transition-colors"
          >
            <ScanLine className="w-3.5 h-3.5" /> AI Scan
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit}>
          <Section icon={Car} title="Vehicle plate" required>
            <input
              type="text"
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              placeholder="KA 05 MN 1234"
              maxLength={15}
              className="w-full px-4 py-4 text-2xl font-bold tracking-[0.3em] text-center bg-cream-50 border-2 border-ink-900/15 rounded-xl focus:border-ink-900 outline-none font-mono uppercase placeholder:font-normal placeholder:text-ink-700/30 placeholder:tracking-normal placeholder:text-base"
              required
              disabled={submitting}
            />
            <p className="text-xs text-ink-700/60 text-center mt-2">
              Or use the <span className="font-semibold text-sienna-500">AI Scan</span> button above
            </p>
          </Section>

          <Section icon={AlertTriangle} title="Reason" required>
            <div className="space-y-2 stagger">
              {reasons.map((r) => {
                const Icon = r.icon;
                const isSelected = reason === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setReason(r.id)}
                    disabled={submitting}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all fade-up ${
                      isSelected ? "border-ink-900 bg-ink-900/5" : "border-ink-900/10 bg-white hover:border-ink-900/30"
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isSelected ? "bg-ink-900 text-cream-50" : "bg-ink-900/5 text-ink-900"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-ink-900 text-sm">{r.label}</div>
                      <div className="text-xs text-ink-700/60">{r.desc}</div>
                    </div>
                    {isSelected && <CheckCircle className="w-5 h-5 text-sienna-500" />}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section icon={MapPin} title="Where on campus?" required>
            <div className="grid grid-cols-2 gap-2">
              {locations.map((loc) => {
                const isSelected = location === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setLocation(loc.id)}
                    disabled={submitting}
                    className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                      isSelected ? "border-ink-900 bg-ink-900 text-cream-50" : "border-ink-900/10 bg-white text-ink-900 hover:border-ink-900/30"
                    }`}
                  >
                    {loc.label}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title="Note" optional>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. White Swift blocking gate 2..."
              rows={3}
              maxLength={200}
              className="w-full px-3 py-3 bg-cream-50 border border-ink-900/15 rounded-xl focus:border-ink-900 outline-none resize-none text-sm"
              disabled={submitting}
            />
            <p className="text-xs text-ink-700/60 mt-1">{note.length}/200</p>
          </Section>

          {error && (
            <div className="flex items-start gap-2 bg-sienna-50 border border-sienna-500/20 text-sienna-700 px-4 py-3 rounded-xl mb-4 text-sm fade-up">
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="card-edit p-4 mb-5 flex items-start gap-3">
            <div className="text-xl">🔒</div>
            <p className="text-xs text-ink-700 leading-relaxed">
              <span className="font-semibold text-ink-900">Your identity stays private.</span>{" "}
              The vehicle owner won't see who reported them. Only campus security can view reporter details.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || !plate || !reason || !location}
            className="w-full btn-accent py-4 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <><Loader2 className="w-5 h-5 animate-spin" />Submitting...</>
            ) : (
              <><AlertCircle className="w-5 h-5" />Submit Report</>
            )}
          </button>

          <p className="text-center text-xs text-ink-700/60 mt-3">
            False reports may result in account suspension
          </p>
        </form>
      </main>
    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-grain" />}>
      <ReportContent />
    </Suspense>
  );
}

function Section({ icon: Icon, title, required, optional, children }) {
  return (
    <div className="card-edit p-5 mb-4 fade-up">
      <div className="flex items-center gap-2 mb-3">
        {Icon && <Icon className="w-4 h-4 text-sienna-500" />}
        <span className="eyebrow text-ink-900/70">{title}</span>
        {required && <span className="text-sienna-500 text-xs">*</span>}
        {optional && <span className="text-ink-700/40 text-xs">(optional)</span>}
      </div>
      {children}
    </div>
  );
}

function DetailRow({ label, value, children }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-ink-700/60">{label}</span>
      {children || <span className="text-ink-900 font-medium">{value}</span>}
    </div>
  );
}
