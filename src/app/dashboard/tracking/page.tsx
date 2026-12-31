"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Camera, Clock3, Info, MapPin, PackageSearch, Search } from "lucide-react";
import {
  searchRegularTracking,
  searchRepackingTracking,
  type TrackingResult,
} from "@/lib/tracking-service";

type SearchState = {
  message?: string;
  error?: boolean;
  results?: TrackingResult[];
};

function readableStatus(status: string) {
  return status.replaceAll("_", " ");
}

function eventDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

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
      const outcome = searchType === "regular"
        ? await searchRegularTracking(query)
        : await searchRepackingTracking(query);

      if (!outcome.ok) {
        setState({ message: outcome.message, error: true });
      } else if (outcome.results.length === 0) {
        setState({ message: "No shipment matches were found. Check the number and try again.", results: [] });
      } else {
        setState({ results: outcome.results });
      }
    } catch (error) {
      setState({
        message: error instanceof Error ? error.message : "Package search could not be completed. Please try again.",
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="portal-content">
      <div className="page-intro">
        <span className="eyebrow"><span className="eyebrow-dot" /> SHIPMENT VISIBILITY</span>
        <h1>Track a package</h1>
        <p>Enter the tracking number from your order or the phone number linked to a repacking request to see the latest available updates.</p>
      </div>

      <div className="tracking-layout">
        <section className="portal-card" aria-labelledby="search-heading">
          <h2 id="search-heading">Find your shipment</h2>
          <p className="card-hint">Search securely for packages linked to your account.</p>
          <div aria-label="Search type" className="tracking-mode" role="group">
            <button aria-pressed={searchType === "regular"} onClick={() => { setSearchType("regular"); setState({}); }} type="button">
              Tracking number
            </button>
            <button aria-pressed={searchType === "repacking"} onClick={() => { setSearchType("repacking"); setState({}); }} type="button">
              Repacking phone
            </button>
          </div>
          <form className="tracking-form" onSubmit={runSearch}>
            <label htmlFor="tracking-query">
              {searchType === "regular" ? "Full or partial tracking number" : "Phone number on your request"}
              <input
                autoComplete="off"
                id="tracking-query"
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchType === "regular" ? "e.g. POG-123456789" : "e.g. +233 24 123 4567"}
                required
                value={query}
              />
            </label>
            <button className="portal-primary-button" disabled={busy} type="submit">
              <Search size={14} /> {busy ? "Searching..." : "Search shipments"}
            </button>
          </form>
          <div className="tracking-hint"><Info size={14} /><span>Your search only returns shipments connected to your account. Your full tracking number is never shared publicly.</span></div>
        </section>

        <section className="tracking-results" aria-label="Shipment search results" aria-live="polite">
          {!state.message && !state.results && (
            <div className="empty-state">
              <span className="empty-icon"><PackageSearch size={20} /></span>
              <h3>Your shipment updates, all in one place</h3>
              <p>Search using your tracking details to see the latest milestones linked to your account.</p>
            </div>
          )}
          {state.message && <p className={`search-feedback${state.error ? " search-feedback-error" : ""}`} role={state.error ? "alert" : "status"}>{state.message}</p>}
          {state.results?.map((result) => (
            <article className="tracking-result" key={result.id}>
              <div className="result-top">
                <div className="result-reference">
                  <small>Shipment reference</small>
                  <strong>{result.internal_reference}</strong>
                </div>
                <span className="status-pill status-muted">{readableStatus(result.status)}</span>
              </div>
              <p className="result-description">{result.description || "Package"} · {result.tracking_number}</p>
              <div className="result-tags">
                <span className={result.payment_status === "paid" ? "status-pill" : "status-pill status-warning"}>
                  Payment {readableStatus(result.payment_status)}
                </span>
              </div>
              {result.images.length ? (
                <div className="package-evidence" aria-label={`Photos for ${result.internal_reference}`}>
                  <div className="package-evidence-heading">
                    <Camera size={13} />
                    <strong>Warehouse evidence</strong>
                  </div>
                  <div className="package-photo-grid">
                    {result.images.slice(0, 4).map((image, index) => (
                      <a href={image} key={image} rel="noopener" target="_blank" title={`Open package photo ${index + 1}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img alt={`${result.description || "Package"} warehouse photo ${index + 1}`} src={image} />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
              {result.events.length ? (
                <ol className="tracking-timeline" aria-label={`Tracking updates for ${result.internal_reference}`}>
                  {result.events.map((item, index) => (
                    <li key={`${item.occurred_at}-${index}`}>
                      <strong>{item.title}</strong>
                      {item.description && <p>{item.description}</p>}
                      <time dateTime={item.occurred_at}><Clock3 size={11} /> {eventDate(item.occurred_at)}</time>
                      {item.location && <p><MapPin size={11} /> {item.location}</p>}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="tracking-hint"><Info size={13} /><span>Updates will appear here as your shipment progresses.</span></p>
              )}
            </article>
          ))}
          {state.results?.length ? (
            <Link className="tracking-more-link" href="/dashboard/repacking">Need help with a repacking request? <ArrowRight size={13} /></Link>
          ) : null}
        </section>
      </div>
    </div>
  );
}
