import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import EventView from "./EventView";

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: event, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !event) {
    if (error) console.error("Event fetch error:", error);
    notFound();
  }

  return <EventView event={event} />;
}
