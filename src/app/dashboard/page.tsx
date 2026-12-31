import Link from "next/link";
import {
  ArrowRight,
  Box,
  CircleDollarSign,
  PackageCheck,
  PackageSearch,
  Ship,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

function readableStatus(status: string) {
  return status.replaceAll("_", " ");
}

function statusClass(status: string) {
  if (["delivered", "arrived", "received", "paid"].includes(status)) return "status-pill";
  if (["damaged", "missing", "cancelled", "pending"].includes(status)) return "status-pill status-warning";
  return "status-pill status-muted";
}

function formatDate(date: string | null) {
  if (!date) return "Not scheduled";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${date}T00:00:00`));
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const [packages, inTransit, delivered, awaitingPayment, containers] = await Promise.all([
    supabase
      .from("tracking_items")
      .select("id, internal_reference, tracking_number, description, status, payment_status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("tracking_items").select("id", { count: "exact", head: true }).eq("status", "in_transit"),
    supabase.from("tracking_items").select("id", { count: "exact", head: true }).eq("status", "delivered"),
    supabase.from("tracking_items").select("id", { count: "exact", head: true }).eq("payment_status", "pending"),
    supabase
      .from("containers")
      .select("id, name, code, loading_date, status, destination")
      .order("loading_date", { ascending: false })
      .limit(3),
  ]);

  const errors = [packages.error, inTransit.error, delivered.error, awaitingPayment.error, containers.error];
  const firstError = errors.find(Boolean);
  const packageRows = packages.data ?? [];
  const containerRows = containers.data ?? [];
  const progressEntries = await Promise.all(
    containerRows.map(async (container) => {
      const { data, error } = await supabase.rpc("container_progress", {
        p_container_id: container.id,
      });
      return {
        id: container.id,
        progress: typeof data === "number" ? data : 0,
        error,
      };
    }),
  );
  const progressError = progressEntries.find((entry) => entry.error)?.error;

  return (
    <div className="portal-content">
      <div className="portal-greeting">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR SHIPMENT SPACE</span>
          <h1>Your dashboard</h1>
          <p>Everything you need to stay close to your deliveries.</p>
        </div>
        <span className="greeting-date">
          {new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}
        </span>
      </div>

      <section className="welcome-banner" aria-label="Welcome">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> A LITTLE CLOSER, EVERY DAY</span>
          <h2>Good things are on their way.</h2>
          <p>Keep your shipments moving with a clear view of every update.</p>
        </div>
        <Link className="portal-primary-button" href="/dashboard/tracking">
          Track a package <ArrowRight size={14} />
        </Link>
      </section>

      {firstError && (
        <p className="dashboard-error" role="alert">
          Some shipment information could not be loaded. Please refresh the page to try again.
        </p>
      )}
      {progressError && (
        <p className="dashboard-error" role="alert">
          Container progress could not be loaded. Other shipment information is still available.
        </p>
      )}

      <section className="stat-grid" aria-label="Shipment summary">
        <article className="stat-card">
          <span className="stat-icon"><Ship size={18} /></span>
          <span><small>In transit</small><strong>{inTransit.count ?? 0}</strong></span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-blue"><PackageCheck size={18} /></span>
          <span><small>Delivered</small><strong>{delivered.count ?? 0}</strong></span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-coral"><CircleDollarSign size={18} /></span>
          <span><small>Awaiting payment</small><strong>{awaitingPayment.count ?? 0}</strong></span>
        </article>
      </section>

      <section className="portal-section" aria-labelledby="recent-shipments">
        <div className="section-title-row">
          <h2 id="recent-shipments">Recent shipments</h2>
          <Link href="/dashboard/tracking">Track a package <ArrowRight size={13} /></Link>
        </div>
        {packageRows.length ? (
          <div className="package-list">
            {packageRows.map((item) => (
              <article className="package-row" key={item.id}>
                <div className="package-main">
                  <span className="package-icon"><Box size={17} /></span>
                  <span>
                    <strong>{item.description || item.internal_reference}</strong>
                    <small>{item.internal_reference} · {item.tracking_number}</small>
                  </span>
                </div>
                <span className="package-meta"><small>Added</small><strong>{formatDate(item.created_at)}</strong></span>
                <span className="package-meta"><small>Payment</small><strong className={statusClass(item.payment_status)}>{readableStatus(item.payment_status)}</strong></span>
                <Link aria-label={`Track shipment ${item.internal_reference}`} className="package-open" href="/dashboard/tracking">
                  <PackageSearch size={17} />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><PackageSearch size={20} /></span>
            <h3>Your shipment list starts here</h3>
            <p>Once a package is linked to your account, you’ll find its latest updates here.</p>
            <Link className="portal-primary-button" href="/dashboard/tracking">Track a package <ArrowRight size={13} /></Link>
          </div>
        )}
      </section>

      <section className="portal-section" aria-labelledby="container-journeys">
        <div className="section-title-row">
          <h2 id="container-journeys">Container journeys</h2>
          <Link href="/dashboard/tracking">View tracking <ArrowRight size={13} /></Link>
        </div>
        {containerRows.length ? (
          <div className="container-grid">
            {containerRows.map((container) => {
              const progress = progressEntries.find((entry) => entry.id === container.id)?.progress ?? 0;
              return (
                <article className="container-card" key={container.id}>
                  <div className="container-card-heading">
                    <span className="container-symbol"><Ship size={17} /></span>
                    <span><strong>{container.name}</strong><small>{container.code}</small></span>
                    <span className={statusClass(container.status)}>{readableStatus(container.status)}</span>
                  </div>
                  <div className="container-destination"><span>Destination</span><strong>{container.destination}</strong></div>
                  <div className="container-progress-track"><span style={{ width: `${progress}%` }} /></div>
                  <div className="container-progress-label"><span>{progress}% journey progress</span><span>Loading {formatDate(container.loading_date)}</span></div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="container-empty">Container updates will appear here when your packages are assigned to a shipment.</p>
        )}
      </section>
    </div>
  );
}
