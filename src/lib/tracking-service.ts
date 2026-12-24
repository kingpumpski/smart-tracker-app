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
  if (auth.user) {
    await supabase.from("tracking_search_history").insert({
      customer_id: auth.user.id,
      search_type: "regular",
      suffix: normalized.suffix,
      result_count: data?.length ?? 0,
    });
  }

  return { ...normalized, results: data ?? [] };
}

export async function searchRepackingTracking(rawPhoneNumber: string) {
  const normalized = normalizeRepackingPhone(rawPhoneNumber);
  if (!normalized.ok) return normalized;

  const supabase = createClient();
  const { data, error } = await supabase.rpc("search_repacking_requests", {
    p_phone_suffix: normalized.suffix,
  });

  if (error) throw error;

  const { data: auth } = await supabase.auth.getUser();
  if (auth.user) {
    await supabase.from("tracking_search_history").insert({
      customer_id: auth.user.id,
      search_type: "repacking",
      suffix: normalized.suffix,
      result_count: data?.length ?? 0,
    });
  }

  return {
    ...normalized,
    results: (data ?? []).map((item: {
      request_id: string;
      reference: string;
      full_tracking_number: string;
      request_status: string;
      payment_status: string | null;
      item_description: string;
      quantity: number;
    }) => ({
      id: item.request_id,
      internal_reference: item.reference,
      tracking_number: item.full_tracking_number,
      status: item.request_status,
      payment_status: item.payment_status ?? "not assessed",
      description: item.item_description,
      quantity: item.quantity,
    })),
  };
}
