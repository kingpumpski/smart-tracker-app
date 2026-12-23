"use client";

import { useState } from "react";
import { searchRegularTracking, searchRepackingTracking } from "@/lib/tracking-service";

type SearchState = {
  message?: string;
  results?: Array<{ id: string; internal_reference: string; tracking_number: string; status: string; payment_status: string }>;
};

export default function TrackingPage() {
  const [searchType, setSearchType] = useState<"regular" | "repacking">("regular");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<SearchState>({});

  async function runSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setState({});

    try {
      const outcome =
        searchType === "regular"
          ? await searchRegularTracking(query)
          : await searchRepackingTracking(query);

      if (!outcome.ok) {
        setState({ message: outcome.message });
      } else if ("results" in outcome && outcome.results.length === 0) {
        setState({ message: "No eligible package matches were found.", results: [] });
      } else if ("results" in outcome) {
        setState({ results: outcome.results });
      }
    } catch (error) {
      setState({
        message: error instanceof Error ? error.message : "Package search could not be completed.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-5 py-8">
      <div className="mx-auto max-w-3xl">
        <a href="/dashboard" className="text-sm font-bold text-[#1d4ed8]">← Dashboard</a>
        <h1 className="mt-3 text-3xl font-black text-[#0b1f3a]">Track a package</h1>

        <form onSubmit={runSearch} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <fieldset>
            <legend className="mb-3 text-sm font-bold text-slate-700">Search type</legend>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setSearchType("regular")} className={`rounded-xl px-4 py-3 text-sm font-bold ${searchType === "regular" ? "bg-[#1d4ed8] text-white" : "bg-slate-100 text-slate-700"}`}>
                Tracking number
              </button>
              <button type="button" onClick={() => setSearchType("repacking")} className={`rounded-xl px-4 py-3 text-sm font-bold ${searchType === "repacking" ? "bg-[#1d4ed8] text-white" : "bg-slate-100 text-slate-700"}`}>
                Repacking phone
              </button>
            </div>
          </fieldset>

          <label htmlFor="tracking-query" className="mt-5 block text-sm font-bold text-slate-700">
            {searchType === "regular" ? "Full or partial tracking number" : "Registered repacking phone number"}
          </label>
          <input
            id="tracking-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            required
            className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 px-4 text-[#0b1f3a]"
            placeholder={searchType === "regular" ? "Enter tracking number" : "Enter repacking phone"}
          />
          <button type="submit" disabled={busy} className="mt-4 min-h-12 w-full rounded-xl bg-[#f59e0b] px-5 font-bold text-[#0b1f3a] disabled:opacity-60">
            {busy ? "Searching..." : "Search"}
          </button>
        </form>

        {state.message && <p role="status" className="mt-5 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">{state.message}</p>}

        {state.results && state.results.length > 0 && (
          <div className="mt-5 space-y-3" aria-live="polite">
            {state.results.map((result) => (
              <article key={result.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1d4ed8]">{result.internal_reference}</p>
                <p className="mt-2 font-black tabular-nums text-[#0b1f3a]">{result.tracking_number}</p>
                <div className="mt-3 flex gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{result.status}</span>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">{result.payment_status}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
