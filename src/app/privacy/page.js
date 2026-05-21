"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Shield } from "lucide-react";

export default function PrivacyPage() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-3xl mx-auto">
          <button onClick={() => router.back()} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div>
            <h1 className="font-display text-xl text-ink-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-sienna-500" /> Privacy Policy
            </h1>
            <p className="text-xs text-ink-700/70">Last updated: May 2026</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-3xl mx-auto">
        <div className="card-edit p-8 space-y-5 text-sm text-ink-700 leading-relaxed fade-up">
          <S t="1. Who we are">
            BNMIT SmartPark is a campus parking management application developed exclusively for
            the BNM Institute of Technology, Bengaluru.
          </S>
          <S t="2. Information we collect">
            <ul className="list-disc ml-5 space-y-1 mt-1">
              <li><strong>Account info:</strong> BNMIT email, name (auto-extracted)</li>
              <li><strong>Vehicle info:</strong> Number plates you report or scan</li>
              <li><strong>Reports:</strong> Reason, location, optional note</li>
              <li><strong>Usage:</strong> Login times, report counts</li>
            </ul>
          </S>
          <S t="3. How we use your data">
            <ul className="list-disc ml-5 space-y-1 mt-1">
              <li>Authenticate you as a BNMIT member</li>
              <li>Display reports to campus security</li>
              <li>Show anonymized activity feeds</li>
              <li>Generate aggregated parking statistics</li>
            </ul>
          </S>
          <S t="4. AI plate scanning">
            Number plate recognition happens <strong>entirely on your device</strong> using Tesseract.js.
            Photos are never uploaded. Only the extracted plate text is sent when you submit a report.
          </S>
          <S t="5. Anonymity">
            Reported vehicle owners cannot see your identity. Only campus security can view reporter
            details for verification.
          </S>
          <S t="6. Data storage">
            Data is stored in Firebase Firestore (Mumbai region) for real-time sync and MySQL for
            structured records. All transfers use HTTPS encryption.
          </S>
          <S t="7. Your rights">
            Request deletion of your account or specific reports at{" "}
            <a href="mailto:admin@bnmit.in" className="text-sienna-500 link-fancy">admin@bnmit.in</a>.
            We comply with the Digital Personal Data Protection Act, 2023 (India).
          </S>
          <S t="8. Contact">
            Questions? Email{" "}
            <a href="mailto:admin@bnmit.in" className="text-sienna-500 link-fancy">admin@bnmit.in</a>.
          </S>
        </div>
      </main>
    </div>
  );
}

function S({ t, children }) {
  return (
    <div>
      <h2 className="font-display text-xl text-ink-900 mb-2">{t}</h2>
      <div>{children}</div>
    </div>
  );
}
