export type EventType = "none" | "party" | "drinks" | "love" | "kiss" | "movie";

export interface Event {
  id: string;
  title: string;
  hosts: string[];
  starts_at: string;
  ends_at: string | null;
  location_name: string | null;
  location_address: string | null;
  description: string | null;
  event_type: EventType;
  cover_image_url: string | null;
  created_at: string;
}

export interface CreateEventPayload {
  title: string;
  hosts: string[];
  starts_at: string;
  ends_at: string | null;
  location_name: string | null;
  location_address: string | null;
  description: string | null;
  event_type: EventType;
  cover_image_url: string | null;
}
