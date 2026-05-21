"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, FileText } from "lucide-react";

export default function TermsPage() {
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
              <FileText className="w-4 h-4 text-sienna-500" /> Terms of Service
            </h1>
            <p className="text-xs text-ink-700/70">Last updated: May 2026</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-3xl mx-auto">
        <div className="card-edit p-8 space-y-5 text-sm text-ink-700 leading-relaxed fade-up">
          <S t="1. Acceptance">
            By using BNMIT SmartPark, you agree to these terms.
          </S>
          <S t="2. Eligibility">
            Valid <code className="text-sienna-500">@bnmit.in</code> or{" "}
            <code className="text-sienna-500">@bnmit.ac.in</code> email required.
            Access is exclusively for BNMIT students, staff, and authorized personnel.
          </S>
          <S t="3. Acceptable use">
            <ul className="list-disc ml-5 space-y-1 mt-1">
              <li>Report vehicles only for genuine violations</li>
              <li>Do not file false reports</li>
              <li>Do not attempt to identify or harass other users</li>
              <li>Do not share your account</li>
            </ul>
          </S>
          <S t="4. False reports">
            Intentionally false reports may lead to:
            <ul className="list-disc ml-5 space-y-1 mt-1">
              <li>Temporary suspension</li>
              <li>Permanent ban</li>
              <li>Disciplinary action by BNMIT administration</li>
            </ul>
          </S>
          <S t="5. AI disclaimer">
            AI plate recognition is a convenience tool. Verify the detected plate before submitting.
          </S>
          <S t="6. Project disclaimer">
            BNMIT SmartPark is a DBMS academic project. Provided "as is" for educational and community use.
          </S>
          <S t="7. Governing law">
            These terms are governed by Indian law, with jurisdiction in Bengaluru, Karnataka.
          </S>
          <S t="8. Contact">
            <a href="mailto:admin@bnmit.in" className="text-sienna-500 link-fancy">admin@bnmit.in</a>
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
