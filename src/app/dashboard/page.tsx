import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  return (
    <main className="min-h-screen bg-[#f8fafc] p-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold text-[#1d4ed8]">P.O.G SMART TRACKER</p>
        <h1 className="mt-2 text-3xl font-black text-[#0b1f3a]">Customer Dashboard</h1>
        <p className="mt-2 text-slate-600">Foundation account access is active.</p>
      </div>
    </main>
  );
}
