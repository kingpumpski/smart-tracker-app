"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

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
        setMessage("Check your email to verify your account.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f8fafc] lg:grid-cols-[1fr_480px]">
      <section className="hidden bg-[#0b1f3a] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-full border border-amber-400 text-lg font-black text-amber-400">POG</div>
          <div>
            <p className="font-bold tracking-[0.16em]">P.O.G LOGISTICS</p>
            <p className="text-sm text-slate-300">Quality is Our Hallmark</p>
          </div>
        </div>
        <div className="max-w-xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-300">Smart Tracker</p>
          <h1 className="mt-4 text-5xl font-black leading-tight">Every shipment. One clear journey.</h1>
        </div>
        <p className="text-sm text-slate-400">Secure customer and authorized staff access</p>
      </section>

      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <p className="text-sm font-bold text-[#1d4ed8]">P.O.G SMART TRACKER</p>
            <h2 className="mt-2 text-3xl font-black text-[#0b1f3a]">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1" aria-label="Authentication mode">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-lg px-4 py-2.5 text-sm font-bold ${mode === "login" ? "bg-white text-[#0b1f3a] shadow" : "text-slate-500"}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`rounded-lg px-4 py-2.5 text-sm font-bold ${mode === "register" ? "bg-white text-[#0b1f3a] shadow" : "text-slate-500"}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-bold text-slate-700">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-[#0b1f3a] shadow-sm"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-bold text-slate-700">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-20 text-[#0b1f3a] shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#1d4ed8]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            {message && (
              <p role="alert" className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900">{message}</p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="min-h-12 w-full rounded-xl bg-[#1d4ed8] px-5 font-bold text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
