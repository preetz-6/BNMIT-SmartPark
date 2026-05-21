"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Mail, CheckCircle, ArrowLeft, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const [error, setError] = useState("");
  const [completingSignIn, setCompletingSignIn] = useState(false);

  useEffect(() => {
    const completeSignIn = async () => {
      if (typeof window === "undefined") return;
      if (isSignInWithEmailLink(auth, window.location.href)) {
        setCompletingSignIn(true);
        let savedEmail = window.localStorage.getItem("bnmitEmailForSignIn");
        if (!savedEmail) savedEmail = window.prompt("Please confirm your BNMIT email:");
        if (!savedEmail) { setCompletingSignIn(false); return; }
        try {
          const result = await signInWithEmailLink(auth, savedEmail, window.location.href);
          window.localStorage.removeItem("bnmitEmailForSignIn");
          const userRef = doc(db, "users", result.user.uid);
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              email: result.user.email,
              name: result.user.email.split("@")[0],
              role: "student",
              vehicleNo: "",
              department: "",
              reportsCount: 0,
              createdAt: serverTimestamp(),
            });
            try {
              await fetch("/api/sql/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  firebase_uid: result.user.uid,
                  email: result.user.email,
                  full_name: result.user.email.split("@")[0],
                  role_name: "student",
                }),
              });
            } catch (e) { console.warn("MySQL sync failed:", e); }
          }
          window.localStorage.setItem("bnmitUser", JSON.stringify({
            uid: result.user.uid,
            email: result.user.email,
          }));
          router.push("/dashboard");
        } catch (err) {
          setError("Sign-in link expired or invalid. Please request a new one.");
          setCompletingSignIn(false);
        }
      }
    };
    completeSignIn();
  }, [router]);

  const handleSendLink = async (e) => {
    e.preventDefault();
    setError("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.endsWith("@bnmit.in") && !cleanEmail.endsWith("@bnmit.ac.in")) {
      setError("Please use your BNMIT email (@bnmit.in or @bnmit.ac.in)");
      return;
    }
    setLoading(true);
    try {
      const actionCodeSettings = {
        url: window.location.origin + "/login",
        handleCodeInApp: true,
      };
      await sendSignInLinkToEmail(auth, cleanEmail, actionCodeSettings);
      window.localStorage.setItem("bnmitEmailForSignIn", cleanEmail);
      setLinkSent(true);
    } catch (err) {
      console.error("Firebase sendSignInLinkToEmail error:", err);
      setError("Could not send login link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (completingSignIn) {
    return (
      <div className="min-h-screen bg-grain flex items-center justify-center px-6">
        <div className="text-center">
          <Logo size={64} />
          <h2 className="font-display text-2xl text-ink-900 mt-6 mb-2">Signing you in...</h2>
          <p className="text-sm text-ink-700/60">Almost there.</p>
        </div>
      </div>
    );
  }

  if (linkSent) {
    return (
      <div className="min-h-screen bg-grain px-6 py-8">
        <button onClick={() => { setLinkSent(false); setEmail(""); }} className="flex items-center gap-2 text-ink-700 hover:text-ink-900 mb-8 font-medium text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="max-w-md mx-auto text-center pt-8 fade-up">
          <div className="inline-flex w-20 h-20 bg-sage-500 rounded-2xl items-center justify-center mb-6 shadow-lift">
            <Mail className="w-10 h-10 text-cream-50" strokeWidth={1.5} />
          </div>
          <div className="eyebrow text-sage-600 mb-3">Email sent</div>
          <h1 className="headline-lg text-ink-900 mb-3">Check your <span className="italic">inbox.</span></h1>
          <p className="text-ink-700 mb-1">We sent a magic link to</p>
          <p className="font-mono font-bold text-ink-900 mb-8">{email}</p>

          <div className="card-edit p-6 text-left mb-6">
            <div className="eyebrow text-ink-900/60 mb-3">Next steps</div>
            <ol className="space-y-3 text-sm">
              {["Open your BNMIT email inbox", "Find the email from BNMIT SmartPark", "Click the magic link inside", "You'll be signed in automatically"].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-ink-900 text-cream-50 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {i + 1}
                  </div>
                  <span className="text-ink-700">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <p className="text-xs text-ink-700/60">
            Didn't get it? Check spam, or{" "}
            <button onClick={() => setLinkSent(false)} className="text-sienna-500 font-semibold link-fancy">
              try again
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grain px-6 py-8">
      <button onClick={() => router.push("/")} className="flex items-center gap-2 text-ink-700 hover:text-ink-900 mb-6 font-medium text-sm">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="max-w-md mx-auto pt-4 fade-up">
        <div className="text-center mb-10">
          <Logo size={64} className="mx-auto mb-6" />
          <div className="eyebrow text-sienna-500 mb-2">Sign in</div>
          <h1 className="headline-lg text-ink-900">Welcome <span className="italic text-gradient-warm">back.</span></h1>
        </div>

        <form onSubmit={handleSendLink} className="card-edit p-6">
          <label className="block text-xs uppercase tracking-wider font-bold text-ink-900/70 mb-2">
            BNMIT Email Address
          </label>
          <div className="relative mb-4">
            <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-ink-700/40" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@bnmit.in"
              className="w-full pl-10 pr-4 py-3 bg-cream-50 border border-ink-900/15 rounded-xl focus:border-ink-900 outline-none text-ink-900 transition-colors"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-sienna-50 border border-sienna-500/20 text-sienna-700 px-3 py-2 rounded-lg mb-4 text-sm fade-up">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email}
            className="w-full btn-primary disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Sending...</>
            ) : (
              <>Send Magic Link <ArrowRight className="w-4 h-4" /></>
            )}
          </button>

          <p className="text-xs text-ink-700/60 text-center mt-3">
            No password needed. Secure email-based sign-in.
          </p>
        </form>

        <div className="mt-6 text-center text-xs text-ink-700/60">
          🔒 Only @bnmit.in and @bnmit.ac.in emails accepted
        </div>
      </div>
    </div>
  );
}
