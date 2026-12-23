import { createClient } from "@/lib/supabase/client";
import { normalizeRegularTracking, normalizeRepackingPhone } from "@/lib/tracking";

export async function searchRegularTracking(rawTrackingNumber: string) {
  const normalized = normalizeRegularTracking(rawTrackingNumber);
  if (!normalized.ok) return normalized;

  const supabase = createClient();
  const { data, error } = await supabase.rpc("search_regular_tracking", {
    p_suffix: normalized.suffix,
  });

  if (error) throw error;

  const { data: auth } = await supabase.auth.getUser();
  await supabase.from("tracking_search_history").insert({
    customer_id: auth.user?.id,
    search_type: "regular",
    suffix: normalized.suffix,
    result_count: data?.length ?? 0,
  });

  return { ...normalized, results: (data ?? []).map((item: { request_id: string; reference: string; full_tracking_number: string; request_status: string; payment_status: string | null; item_description: string; quantity: number }) => ({\n    id: item.request_id,\n    internal_reference: item.reference,\n    tracking_number: item.full_tracking_number,\n    status: item.request_status,\n    payment_status: item.payment_status ?? "not assessed",\n    description: item.item_description,\n    quantity: item.quantity,\n  })) };\n}

export async function searchRepackingTracking(rawPhoneNumber: string) {
  const normalized = normalizeRepackingPhone(rawPhoneNumber);
  if (!normalized.ok) return normalized;

  const supabase = createClient();
  const { data, error } = await supabase.rpc("search_repacking_requests", {
    p_phone_suffix: normalized.suffix,
  });

  if (error) throw error;

  const { data: auth } = await supabase.auth.getUser();
  await supabase.from("tracking_search_history").insert({
    customer_id: auth.user?.id,
    search_type: "repacking",
    suffix: normalized.suffix,
    result_count: data?.length ?? 0,
  });

  return { ...normalized, results: data ?? [] };
}
