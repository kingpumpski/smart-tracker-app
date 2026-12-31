import { createClient } from "@/lib/supabase/server";
import { RepackingWorkspace, type RepackingRequest } from "./repacking-workspace";
import { redirect } from "next/navigation";

export const instant = false;

export default async function RepackingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data, error } = await supabase
    .from("repacking_requests")
    .select("id, reference, item_description, quantity, status, created_at")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })
    .limit(8);

  const requests: RepackingRequest[] = data ?? [];

  return (
    <RepackingWorkspace
      loadError={error ? "Your existing requests could not be loaded. You can still submit a new request." : ""}
      requests={requests}
    />
  );
}
