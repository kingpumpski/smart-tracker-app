import { createClient } from "@/lib/supabase/client";
import { normalizeRegularTracking, normalizeRepackingPhone } from "@/lib/tracking";

export type TrackingEvent = {
  title: string;
  description: string | null;
  location: string | null;
  occurred_at: string;
};

export type TrackingResult = {
  id: string;
  internal_reference: string;
  tracking_number: string;
  description: string | null;
  status: string;
  payment_status: string;
  created_at: string;
  images: string[];
  events: TrackingEvent[];
};

async function completeSearch(
  supabase: ReturnType<typeof createClient>,
  normalized: Extract<ReturnType<typeof normalizeRegularTracking>, { ok: true }>,
  items: Omit<TrackingResult, "events" | "images">[],
  searchType: "regular" | "repacking",
) {
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!auth.user) throw new Error("Sign in to search your shipments.");

  const eventsByItem = new Map<string, TrackingEvent[]>();
  const imagesByItem = new Map<string, string[]>();
  if (items.length) {
    const { data: imageRows } = await supabase
      .from("package_images")
      .select("tracking_item_id, storage_path")
      .in("tracking_item_id", items.map((item) => item.id))
      .order("created_at", { ascending: false });

    if (imageRows?.length) {
      const paths = imageRows.map((row) => row.storage_path);
      const { data: signedRows } = await supabase.storage
        .from("package-evidence")
        .createSignedUrls(paths, 3600);
      const signedByPath = new Map(
        (signedRows ?? []).map((row) => [row.path, row.signedUrl]),
      );

      for (const image of imageRows) {
        const signedUrl = signedByPath.get(image.storage_path);
        if (!signedUrl) continue;
        const itemImages = imagesByItem.get(image.tracking_item_id) ?? [];
        itemImages.push(signedUrl);
        imagesByItem.set(image.tracking_item_id, itemImages);
      }
    }

    const { data: events, error: eventsError } = await supabase
      .from("tracking_events")
      .select("tracking_item_id, title, description, location, occurred_at")
      .in("tracking_item_id", items.map((item) => item.id))
      .order("occurred_at", { ascending: false });
    if (eventsError) throw eventsError;

    for (const event of events ?? []) {
      const itemEvents = eventsByItem.get(event.tracking_item_id) ?? [];
      itemEvents.push({
        title: event.title,
        description: event.description,
        location: event.location,
        occurred_at: event.occurred_at,
      });
      eventsByItem.set(event.tracking_item_id, itemEvents);
    }
  }

  const { error: historyError } = await supabase.from("tracking_search_history").insert({
    customer_id: auth.user.id,
    search_type: searchType,
    suffix: normalized.suffix,
    result_count: items.length,
  });
  if (historyError) throw historyError;

  return {
    ...normalized,
    results: items.map((item) => ({
      ...item,
      images: imagesByItem.get(item.id) ?? [],
      events: eventsByItem.get(item.id) ?? [],
    })),
  };
}

export async function searchRegularTracking(rawTrackingNumber: string) {
  const normalized = normalizeRegularTracking(rawTrackingNumber);
  if (!normalized.ok) return normalized;

  const supabase = createClient();
  const { data, error } = await supabase.rpc("search_regular_tracking", {
    p_suffix: normalized.suffix,
  });

  if (error) throw error;

  return completeSearch(supabase, normalized, data ?? [], "regular");
}

export async function searchRepackingTracking(rawPhoneNumber: string) {
  const normalized = normalizeRepackingPhone(rawPhoneNumber);
  if (!normalized.ok) return normalized;

  const supabase = createClient();
  const { data, error } = await supabase.rpc("search_repacking_tracking", {
    p_phone_suffix: normalized.suffix,
  });

  if (error) throw error;

  return completeSearch(supabase, normalized, data ?? [], "repacking");
}
