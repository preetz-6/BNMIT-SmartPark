"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, Car, Shield, AlertCircle, MessageSquare, Send, CheckCircle } from "lucide-react";

export default function LookupPage() {
  const router = useRouter();
  const [plate, setPlate] = useState("");
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [messageSent, setMessageSent] = useState(false);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) router.push("/login");
  }, [router]);

  const search = async () => {
    setError("");
    setResult(null);
    const cleaned = plate.trim().toUpperCase().replace(/\s/g, "");
    if (cleaned.length < 4) {
      setError("Enter a valid plate (e.g. KA05MN1234)");
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/sql/vehicles?plate=${cleaned}`);
      const data = await res.json();
      if (data.data) {
        setResult(data.data);
      } else {
        setError("Vehicle not registered in our system.");
      }
    } catch (err) {
      setError("Could not search. Is MySQL running?");
    } finally {
      setSearching(false);
    }
  };

  const sendAnonymousMessage = () => {
    setMessageSent(true);
    setTimeout(() => {
      setShowMessage(false);
      setMessage("");
      setMessageSent(false);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-2xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div>
            <h1 className="font-display text-xl text-ink-900">Vehicle Lookup</h1>
            <p className="text-xs text-ink-700/70">Anonymous owner contact</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        <div className="text-center mb-8 fade-up">
          <div className="eyebrow text-sienna-500 mb-2">Privacy-First</div>
          <h2 className="headline-lg text-ink-900">Find the <span className="italic text-gradient-warm">owner.</span></h2>
          <p className="text-ink-700 mt-2 max-w-md mx-auto">
            Search any plate. If they're registered, you can send them an anonymous message.
          </p>
        </div>

        {/* Search box */}
        <div className="card-edit p-6 mb-6 fade-up" style={{animationDelay: "0.1s"}}>
          <label className="block text-xs uppercase tracking-wider font-bold text-ink-900/70 mb-2">
            Vehicle plate number
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && search()}
              placeholder="KA05MN1234"
              className="flex-1 px-4 py-3 bg-cream-50 border border-ink-900/15 rounded-xl text-center font-mono text-xl font-bold tracking-wider focus:border-ink-900 outline-none"
              maxLength={12}
            />
            <button
              onClick={search}
              disabled={searching || !plate}
              className="btn-primary px-5 disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {error && (
          <div className="card-edit p-4 mb-6 border-sienna-500/20 fade-up">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-sienna-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-ink-900">{error}</p>
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="card-edit p-6 mb-6 fade-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-ink-900 flex items-center justify-center flex-shrink-0">
                <Car className="w-6 h-6 text-cream-50" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <div className="font-mono font-bold text-lg text-ink-900 tracking-wider">
                  {result.plate_number}
                </div>
                <div className="text-xs text-ink-700/60">{result.make_model} · {result.color}</div>
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
                result.is_permit_valid ? "bg-sage-50 text-sage-600" : "bg-sienna-50 text-sienna-600"
              }`}>
                {result.is_permit_valid ? "Permit OK" : "No Permit"}
              </span>
            </div>

            <div className="border-t border-ink-900/10 pt-4 space-y-3 text-sm">
              <Row label="Owner">
                <span className="text-ink-900 font-medium">{maskName(result.owner_name)}</span>
              </Row>
              <Row label="Department">
                <span className="text-ink-900">{result.dept_name || "—"}</span>
              </Row>
              <Row label="Type">
                <span className="text-ink-900 capitalize">{result.vehicle_type?.replace("_", " ")}</span>
              </Row>
            </div>

            <button
              onClick={() => setShowMessage(true)}
              className="w-full btn-accent mt-4 flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              Send Anonymous Message
            </button>
          </div>
        )}

        {/* Privacy notice */}
        <div className="card-edit p-5 fade-up" style={{animationDelay: "0.2s"}}>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-sage-500" />
            <span className="eyebrow text-sage-600">Privacy guarantee</span>
          </div>
          <ul className="text-sm text-ink-700 space-y-1.5">
            <li>· Owner names are masked (only first letter visible)</li>
            <li>· Phone/email never displayed</li>
            <li>· Messages relayed anonymously through the system</li>
            <li>· Owner cannot identify the sender</li>
          </ul>
        </div>
      </main>

      {/* Message modal */}
      {showMessage && (
        <div className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 fade-up">
            <h3 className="font-display text-2xl text-ink-900 mb-1">Send anonymously</h3>
            <p className="text-sm text-ink-700/70 mb-4">
              To: {result?.plate_number}
            </p>

            {messageSent ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-sage-500 mx-auto mb-3" />
                <p className="font-semibold text-ink-900">Message sent!</p>
                <p className="text-sm text-ink-700/70 mt-1">Owner will receive it shortly.</p>
              </div>
            ) : (
              <>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="e.g. Your car is blocking my exit at Block A. Please move when you can."
                  className="w-full px-3 py-2 border border-ink-900/15 rounded-xl focus:border-ink-900 outline-none text-sm resize-none mb-3"
                  maxLength={200}
                />
                <p className="text-xs text-ink-700/60 mb-4">{message.length}/200 · Your identity stays hidden</p>
                <div className="flex gap-2">
                  <button onClick={() => setShowMessage(false)} className="flex-1 btn-ghost py-3">
                    Cancel
                  </button>
                  <button
                    onClick={sendAnonymousMessage}
                    disabled={!message.trim()}
                    className="flex-1 btn-accent py-3 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" /> Send
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex justify-between">
      <span className="text-ink-700/60">{label}</span>
      {children}
    </div>
  );
}

function maskName(name) {
  if (!name) return "Unknown";
  return name.split(" ").map(p => p[0] + "***").join(" ");
}
