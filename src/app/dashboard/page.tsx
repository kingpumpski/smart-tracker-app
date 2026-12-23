import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: containers } = await supabase
    .from("containers")
    .select("id, name, code, loading_date, status, destination")
    .order("loading_date", { ascending: false })
    .limit(6);
  const progressEntries = await Promise.all(
    (containers ?? []).map(async (container) => {
      const { data } = await supabase.rpc("container_progress", {
        p_container_id: container.id,
      });
      return [container.id, typeof data === "number" ? data : 0] as const;
    }),
  );
  const progressByContainer = Object.fromEntries(progressEntries);

  return (
    <main className="min-h-screen bg-[#f8fafc] p-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold text-[#1d4ed8]">P.O.G SMART TRACKER</p>
        <h1 className="mt-2 text-3xl font-black text-[#0b1f3a]">Customer Dashboard</h1>
        <p className="mt-2 text-slate-600">Foundation account access is active.</p>
        <a
          href="/dashboard/tracking"
          className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-[#1d4ed8] px-5 font-bold text-white"
        >
          Track a package
        </a>

        <section className="mt-8" aria-labelledby="containers-heading">
          <h2 id="containers-heading" className="text-xl font-black text-[#0b1f3a]">Your containers</h2>
          {containers && containers.length > 0 ? (
            <div className="-mx-6 mt-4 flex gap-4 overflow-x-auto px-6 pb-3">
              {containers.map((container) => (
                <article key={container.id} className="min-w-[280px] rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-sm font-black text-[#0b1f3a]">{container.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{container.code}</p>
                  <p className="mt-4 text-sm text-slate-600">
                    Loading: {container.loading_date ?? "Not scheduled"}
                  </p>
                  <div className="mt-3 rounded-full bg-slate-100 p-1">
                    <div
                      className="h-2 rounded-full bg-[#0d9488]"
                      style={{ width: `${progressByContainer[container.id] ?? 0}%` }}
                    />
                  </div>
                  <p className="mt-3 text-sm font-bold text-emerald-700">{container.status}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
              No containers are currently linked to eligible packages.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
