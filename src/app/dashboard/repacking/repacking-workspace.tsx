"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Info, RotateCcw, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { normalizeRepackingPhone } from "@/lib/tracking";

export type RepackingRequest = {
  id: string;
  reference: string;
  item_description: string;
  quantity: number;
  status: string;
  created_at: string;
};

export function RepackingWorkspace({
  requests: initialRequests,
  loadError,
}: {
  requests: RepackingRequest[];
  loadError: string;
}) {
  const [requests, setRequests] = useState(initialRequests);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function createRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSuccess(false);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const phone = normalizeRepackingPhone(String(formData.get("phone") ?? ""));
    if (!phone.ok) {
      setMessage(phone.message);
      setBusy(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Your session has expired. Sign in again to submit a request.");

      const { data, error } = await supabase
        .from("repacking_requests")
        .insert({
          customer_id: auth.user.id,
          full_tracking_number: String(formData.get("trackingNumber") ?? "").trim(),
          purchase_date: String(formData.get("purchaseDate") ?? "") || null,
          item_description: String(formData.get("description") ?? "").trim(),
          quantity: Number(formData.get("quantity")),
          additional_note: String(formData.get("note") ?? "").trim() || null,
          repacking_phone_suffix: phone.suffix,
        })
        .select("id, reference, item_description, quantity, status, created_at")
        .single();

      if (error) throw error;
      setRequests((current) => [data, ...current].slice(0, 8));
      form.reset();
      setSuccess(true);
      setMessage(`Request received. Your reference is ${data.reference}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your repacking request could not be submitted. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="portal-content">
      <div className="page-intro">
        <span className="eyebrow"><span className="eyebrow-dot" /> WAREHOUSE SUPPORT</span>
        <h1>Repacking requests</h1>
        <p>Ask our team to combine or prepare a purchase before it ships. You can check your submitted requests here.</p>
      </div>

      {loadError && <p className="dashboard-error" role="alert">{loadError}</p>}
      <div className="repacking-layout">
        <section className="portal-card" aria-labelledby="request-heading">
          <h2 id="request-heading">Start a request</h2>
          <p className="card-hint">Share the details from your order so our warehouse team can identify it.</p>
          <form className="repacking-form" onSubmit={createRequest}>
            <label>
              Full tracking number
              <input autoComplete="off" name="trackingNumber" placeholder="From your store or carrier" required />
            </label>
            <label>
              Purchase date <span>(optional)</span>
              <input name="purchaseDate" type="date" />
            </label>
            <label className="form-wide">
              Item description
              <input name="description" placeholder="What should our team look for?" required />
            </label>
            <label>
              Quantity
              <input defaultValue="1" max="999" min="1" name="quantity" required type="number" />
            </label>
            <label>
              Repacking contact phone
              <input autoComplete="tel" name="phone" placeholder="+233 24 123 4567" required type="tel" />
            </label>
            <label className="form-wide">
              Additional note <span>(optional)</span>
              <textarea name="note" placeholder="Anything else our warehouse team should know?" />
            </label>
            {message && <p className={`auth-message form-wide${success ? " auth-message-success" : ""}`} role={success ? "status" : "alert"}>{message}</p>}
            <button className="portal-primary-button form-wide" disabled={busy} type="submit">
              <Send size={14} /> {busy ? "Submitting..." : "Submit repacking request"}
            </button>
          </form>
          <div className="request-note"><Info size={15} /><span>Your phone is matched securely to your request. A request reference will be created after submission.</span></div>
        </section>

        <section className="portal-card" aria-labelledby="requests-heading">
          <div className="section-title-row">
            <h2 id="requests-heading">Your recent requests</h2>
            <span className="request-count">{requests.length}</span>
          </div>
          {requests.length ? (
            <div className="request-list">
              {requests.map((request) => (
                <article className="request-row" key={request.id}>
                  <div className="request-row-top">
                    <strong>{request.reference}</strong>
                    <span className={`status-pill${request.status === "cancelled" ? " status-muted" : ""}`}>{request.status}</span>
                  </div>
                  <p>{request.item_description} · Qty {request.quantity}</p>
                  <small>Submitted {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(request.created_at))}</small>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon"><RotateCcw size={19} /></span>
              <h3>No requests yet</h3>
              <p>When you submit a repacking request, you can follow its status here.</p>
            </div>
          )}
          <Link className="request-track-link" href="/dashboard/tracking">Track a shipment <ArrowRight size={13} /></Link>
        </section>
      </div>
    </div>
  );
}
