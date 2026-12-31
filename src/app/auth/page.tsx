"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Box, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "register") {
      setMode("register");
    }
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setIsSuccess(false);

    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        setIsSuccess(true);
        setMessage("Your account is almost ready. Check your email for a verification link.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <Link className="brand-lockup" href="/">
          <span className="brand-symbol"><Box size={21} /></span>
          <span className="brand-copy"><strong>P.O.G LOGISTICS</strong><span>Quality is our hallmark</span></span>
        </Link>
        <div className="auth-story">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> YOUR SHIPMENTS, IN SAFE HANDS</span>
          <h1>Every package has a story.</h1>
          <p>Sign in to follow yours — from its first warehouse scan to the moment it arrives.</p>
        </div>
        <div className="auth-visual-footer"><ShieldCheck size={16} /> Private, account-based shipment tracking</div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <Link className="auth-back" href="/"><ArrowLeft size={14} /> Back to P.O.G Logistics</Link>
          <div className="auth-heading">
            <span className="eyebrow"><span className="eyebrow-dot" /> P.O.G SMART TRACKER</span>
            <h2>{mode === "login" ? "Welcome back" : "Your journey starts here"}</h2>
            <p>{mode === "login" ? "Sign in to check on your shipments." : "Create an account to keep your shipments close."}</p>
          </div>

          <div aria-label="Authentication mode" className="auth-mode-switch" role="group">
            <button aria-pressed={mode === "login"} onClick={() => { setMode("login"); setMessage(""); }} type="button">Sign in</button>
            <button aria-pressed={mode === "register"} onClick={() => { setMode("register"); setMessage(""); }} type="button">Create account</button>
          </div>

          <form className="auth-form" onSubmit={submit}>
            <div className="field-group">
              <label htmlFor="email">Email address</label>
              <input
                autoComplete="email"
                id="email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </div>
            <div className="field-group">
              <label htmlFor="password">Password</label>
              <div className="password-input">
                <input
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  id="password"
                  minLength={8}
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {message && <p className={`auth-message${isSuccess ? " auth-message-success" : ""}`} role={isSuccess ? "status" : "alert"}>{message}</p>}
            <button className="button auth-submit" disabled={busy} type="submit">
              {busy ? "Please wait..." : mode === "login" ? "Sign in to your account" : "Create my account"}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>
          <p className="auth-terms">
            Your account is for your shipment details only. Need help? Contact the P.O.G Logistics team.
          </p>
        </div>
      </section>
    </main>
  );
}
