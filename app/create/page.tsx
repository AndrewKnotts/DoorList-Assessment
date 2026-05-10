"use client";

export const dynamic = "force-dynamic";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import FloatingEmojis from "@/components/FloatingEmojis";
import PhotoPickerSidebar from "@/components/PhotoPickerSidebar";
import DateTimePicker from "@/components/DateTimePicker";
import { createClient } from "@/utils/supabase/client";
import type { EventType } from "@/types/event";

const EVENT_TYPES: { type: EventType; emoji: string; label: string }[] = [
  { type: "none", emoji: "⊘", label: "None" },
  { type: "party", emoji: "🎉", label: "Party" },
  { type: "drinks", emoji: "🍷", label: "Drinks" },
  { type: "love", emoji: "💝", label: "Love" },
  { type: "kiss", emoji: "💋", label: "Kiss" },
  { type: "movie", emoji: "🎞️", label: "Movie" },
];

const EVENT_EMOJI_MAP: Record<EventType, string> = {
  none: "🎉",
  party: "🎉",
  drinks: "🍷",
  love: "💝",
  kiss: "💋",
  movie: "🎞️",
};

const PRESET_THUMBNAILS = [
  "https://picsum.photos/seed/0/300/300",
  "https://picsum.photos/seed/1/300/300",
  "https://picsum.photos/seed/2/300/300",
  "https://picsum.photos/seed/3/300/300",
  "https://picsum.photos/seed/4/300/300",
  "https://picsum.photos/seed/5/300/300",
  "https://picsum.photos/seed/6/300/300",
  "https://picsum.photos/seed/7/300/300",
  "https://picsum.photos/seed/8/300/300",
  "https://picsum.photos/seed/9/300/300",
  "https://picsum.photos/seed/10/300/300",
  "https://picsum.photos/seed/11/300/300",
  "https://picsum.photos/seed/12/300/300",
  "https://picsum.photos/seed/13/300/300",
  "https://picsum.photos/seed/14/300/300",
];

export default function CreateEventPage() {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [hosts, setHosts] = useState<string[]>([]);
  const [hostInput, setHostInput] = useState("");
  const [startsAt, setStartsAt] = useState<Date | null>(null);
  const [endsAt, setEndsAt] = useState<Date | null>(null);
  const [showEndTime, setShowEndTime] = useState(false);
  const [endAutoOpen, setEndAutoOpen] = useState(false);
  const [locationName, setLocationName] = useState("");
  const [locationAddress, setLocationAddress] = useState("");
  const [description, setDescription] = useState("");
  const [eventType, setEventType] = useState<EventType>("party");
  const [coverUrl, setCoverUrl] = useState(PRESET_THUMBNAILS[0]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [successId, setSuccessId] = useState<string | null>(null);

  // Background crossfade
  const [bgUrl, setBgUrl] = useState(PRESET_THUMBNAILS[0]);
  const [fadingBgUrl, setFadingBgUrl] = useState<string | null>(null);
  const bgTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Thumbnail drag-to-scroll
  const thumbStripRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ dragging: false, startX: 0, scrollLeft: 0 });
  const handleThumbMouseDown = (e: React.MouseEvent) => {
    const el = thumbStripRef.current; if (!el) return;
    dragState.current = { dragging: true, startX: e.pageX - el.offsetLeft, scrollLeft: el.scrollLeft };
    el.style.cursor = "grabbing";
  };
  const handleThumbMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.dragging || !thumbStripRef.current) return;
    e.preventDefault();
    thumbStripRef.current.scrollLeft = dragState.current.scrollLeft - (e.pageX - thumbStripRef.current.offsetLeft - dragState.current.startX);
  };
  const handleThumbMouseUp = () => {
    dragState.current.dragging = false;
    if (thumbStripRef.current) thumbStripRef.current.style.cursor = "grab";
  };

  // Pending host counts toward validity so button enables while typing
  const pendingHost = hostInput.trim();
  const effectiveHostCount = hosts.length + (pendingHost && !hosts.includes(pendingHost) ? 1 : 0);
  const isValid = title.trim().length > 0 && effectiveHostCount > 0 && !!startsAt;

  const addHost = () => {
    const name = hostInput.trim();
    if (name && !hosts.includes(name)) setHosts((p) => [...p, name]);
    setHostInput("");
  };
  const removeHost = (name: string) => setHosts((p) => p.filter((h) => h !== name));

  const handleCoverChange = (url: string) => {
    setCoverUrl(url);
    setFadingBgUrl(bgUrl);
    setBgUrl(url);
    clearTimeout(bgTimerRef.current);
    bgTimerRef.current = setTimeout(() => setFadingBgUrl(null), 700);
  };

  const handleSubmit = async () => {
    // Flush any typed-but-not-committed host
    const finalHosts = [...hosts];
    if (pendingHost && !finalHosts.includes(pendingHost)) {
      finalHosts.push(pendingHost);
      setHosts(finalHosts);
      setHostInput("");
    }

    const newErrors: string[] = [];
    if (!title.trim()) newErrors.push("Event title is required");
    if (finalHosts.length === 0) newErrors.push("At least one host is required");
    if (!startsAt) newErrors.push("Start time is required");
    if (newErrors.length > 0) { setErrors(newErrors); return; }

    if (submitting) return;
    setErrors([]);
    setSubmitting(true);

    try {
      const { data, error } = await supabase
        .from("events")
        .insert({
          title: title.trim(),
          hosts: finalHosts,
          starts_at: startsAt!.toISOString(),
          ends_at: endsAt ? endsAt.toISOString() : null,
          location_name: locationName.trim() || null,
          location_address: locationAddress.trim() || null,
          description: description.trim() || null,
          event_type: eventType,
          cover_image_url: coverUrl || null,
        })
        .select()
        .single();

      if (error) throw error;
      setSuccessId(data.id);
      setTimeout(() => router.push(`/events/${data.id}`), 2200);
    } catch (err) {
      console.error(err);
      setErrors(["Something went wrong — please try again."]);
      setSubmitting(false);
    }
  };

  const showEmojis = title.trim().length > 0 || hosts.length > 0;
  const floatingEmoji = EVENT_EMOJI_MAP[eventType];

  return (
    <div className="min-h-screen bg-[#3a3a3a] flex items-center justify-center p-6">
      {/* Floating emojis — above everything (z-20) */}
      {showEmojis && <FloatingEmojis emoji={floatingEmoji} />}

      {/* Gaussian blur background crossfade */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        {fadingBgUrl && (
          <div className="absolute inset-0 scale-150" style={{
            backgroundImage: `url(${fadingBgUrl})`,
            backgroundSize: "cover", backgroundPosition: "center",
            filter: "blur(60px) saturate(1.4)",
            animation: "bgFadeOut 700ms forwards",
          }} />
        )}
        <div className="absolute inset-0 scale-150" style={{
          backgroundImage: `url(${bgUrl})`,
          backgroundSize: "cover", backgroundPosition: "center",
          filter: "blur(60px) saturate(1.4)",
          opacity: fadingBgUrl ? undefined : 0.6,
          animation: fadingBgUrl ? "bgFadeIn 700ms forwards" : undefined,
        }} />
        <div className="absolute inset-0 bg-white/50" />
      </div>

      {/* Card — z-10, no overflow-hidden so rings aren't clipped */}
      <div className="relative z-10 w-full max-w-4xl rounded-3xl" >
        <div className="flex min-h-[520px]">

          {/* ── Left: Form ── */}
          <div className="w-1/2 p-8 flex flex-col gap-5 min-w-0">

            {/* Error text */}
            {errors.length > 0 && (
              <div>
                {errors.map((e) => (
                  <p key={e} className="text-sm text-red-500 font-medium">{e}</p>
                ))}
              </div>
            )}

            {/* Title */}
            <div className="relative">
              {!title && (
                <div className="absolute inset-0 flex items-center pointer-events-none">
                  <span className="text-3xl font-bold" style={{ color: "rgba(0,0,0,0.35)" }}>
                    Event Title<span className="text-red-500">*</span>
                  </span>
                </div>
              )}
              <input
                type="text"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrors([]); }}
                placeholder=""
                className="text-3xl font-bold bg-transparent outline-none text-black/90 w-full"
              />
            </div>

            {/* Hosts */}
            <div className="bg-black/8 rounded-2xl overflow-hidden">
              {hosts.map((host) => (
                <div key={host} className="flex items-center gap-3 px-4 py-3 border-b border-white/20">
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {host.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <span className="flex-1 text-sm text-black/90">{host}</span>
                  <button onClick={() => removeHost(host)} className="w-6 h-6 rounded-full bg-black/10 flex items-center justify-center text-black/40 hover:text-black/70 cursor-pointer">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="text-black/40 text-lg cursor-pointer">+</span>
                <div className="relative flex-1">
                  {!hostInput && (
                    <div className="absolute inset-0 flex items-center pointer-events-none">
                      <span className="text-sm" style={{ color: "rgba(0,0,0,0.35)" }}>
                        Add Host{hosts.length === 0 && <span className="text-red-500">*</span>}
                      </span>
                    </div>
                  )}
                  <input
                    type="text"
                    value={hostInput}
                    onChange={(e) => { setHostInput(e.target.value); setErrors([]); }}
                    onKeyDown={(e) => { if (e.key === "Enter") addHost(); }}
                    onBlur={addHost}
                    placeholder=""
                    className="w-full bg-transparent outline-none text-sm text-black/90"
                  />
                </div>
              </div>
            </div>

            {/* Date/Time */}
            <div className="bg-black/8 rounded-2xl px-4 py-3">
              <div className="flex items-stretch gap-3">
                <div className="flex flex-col items-center pt-1 pb-1">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "rgba(0,0,0,0.35)" }} />
                  <div className="flex-1 w-0 my-1" style={{ borderLeft: "2px dashed rgba(0,0,0,0.2)" }} />
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ border: "2px solid rgba(0,0,0,0.35)" }} />
                </div>
                <div className="flex-1 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: "rgba(0,0,0,0.5)" }}>Starts</span>
                    <DateTimePicker
                      value={startsAt}
                      onChange={(d) => { setStartsAt(d); setErrors([]); }}
                      placeholder="Add Start Time"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: "rgba(0,0,0,0.5)" }}>Ends</span>
                    {showEndTime ? (
                      <DateTimePicker
                        value={endsAt}
                        onChange={(d) => { setEndsAt(d); setEndAutoOpen(false); }}
                        placeholder="Add End-Time"
                        minDate={startsAt}
                        autoOpen={endAutoOpen}
                      />
                    ) : (
                      <button
                        onClick={() => { setShowEndTime(true); setEndAutoOpen(true); }}
                        className="text-sm text-blue-500 hover:text-blue-700 transition-colors font-medium cursor-pointer"
                      >
                        Add End-Time
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-black/8 rounded-2xl px-4 py-3 flex items-center gap-3">
              <svg style={{ color: "rgba(0,0,0,0.4)" }} className="shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1.5C5.515 1.5 3.5 3.515 3.5 6c0 3.375 4.5 8.5 4.5 8.5S12.5 9.375 12.5 6c0-2.485-2.015-4.5-4.5-4.5z" stroke="currentColor" strokeWidth="1.3" />
                <circle cx="8" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.3" />
              </svg>
              <div className="flex-1 flex flex-col gap-1">
                <input type="text" placeholder="Venue name" value={locationName} onChange={(e) => setLocationName(e.target.value)}
                  className="bg-transparent outline-none text-sm text-black/90 placeholder:text-black/35 w-full" />
                <input type="text" placeholder="Address" value={locationAddress} onChange={(e) => setLocationAddress(e.target.value)}
                  className="bg-transparent outline-none text-xs text-black/80 placeholder:text-black/30 w-full" />
              </div>
            </div>

            {/* Description */}
            <div className="bg-black/8 rounded-2xl px-4 py-3 flex items-start gap-3">
              <svg style={{ color: "rgba(0,0,0,0.4)" }} className="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
                <path d="M5 6h6M5 9h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <textarea
                placeholder="Add description"
                value={description}
                rows={1}
                onChange={(e) => {
                  setDescription(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
                }}
                className="flex-1 bg-transparent outline-none text-sm text-black/90 placeholder:text-black/35 resize-none thumb-scroll-y"
                style={{ minHeight: "1.5rem", maxHeight: "160px" }}
              />
            </div>

            {/* Event type — larger buttons */}
            <div className="flex items-center gap-3">
              {EVENT_TYPES.map(({ type, emoji, label }) => (
                <button
                  key={type}
                  onClick={() => setEventType(type)}
                  title={label}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all border-2 cursor-pointer"
                  style={{
                    borderColor: eventType === type ? "#60a5fa" : "rgba(0,0,0,0.15)",
                    background: eventType === type ? "rgba(0,0,0,0.12)" : "rgba(0,0,0,0.07)",
                    transform: eventType === type ? "scale(1.15)" : "scale(1)",
                    boxShadow: eventType === type ? "0 0 0 3px rgba(96,165,250,0.3)" : "none",
                  }}
                >
                  {type === "none" ? (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle cx="10" cy="10" r="8" stroke="#aaa" strokeWidth="1.5" />
                      <path d="M5 15L15 5" stroke="#aaa" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  ) : emoji}
                </button>
              ))}
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl font-semibold text-base transition-all cursor-pointer"
              style={{
                background: isValid && !submitting ? "#3b82f6" : "rgba(255,255,255,0.2)",
                color: isValid && !submitting ? "white" : "rgba(0,0,0,0.35)",
                boxShadow: isValid && !submitting ? "0 4px 20px rgba(59,130,246,0.35)" : "none",
              }}
            >
              {submitting ? "Creating…" : "Create Event"}
            </button>
          </div>

          {/* ── Right: Photo preview + thumbnail strip ── */}
          <div className="w-1/2 p-8 flex flex-col gap-4">
            <button
              onClick={() => setPickerOpen(true)}
              className="relative w-full aspect-square rounded-2xl overflow-hidden group shadow-xl cursor-pointer"
            >
              <Image src={coverUrl} alt="Event cover" fill className="object-cover" unoptimized />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 text-white text-sm font-medium transition-opacity">
                  Change photo
                </span>
              </div>
            </button>

            {/* Thumbnail strip */}
            <div
              ref={thumbStripRef}
              className="flex gap-2 overflow-x-auto thumb-scroll w-full py-2 cursor-grab select-none"
              onMouseDown={handleThumbMouseDown}
              onMouseMove={handleThumbMouseMove}
              onMouseUp={handleThumbMouseUp}
              onMouseLeave={handleThumbMouseUp}
            >
              <button
                onClick={() => setPickerOpen(true)}
                className="w-14 h-14 rounded-xl bg-black/8 shrink-0 flex items-center justify-center hover:bg-black/12 transition-colors cursor-pointer"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="2" y="2" width="16" height="16" rx="3" stroke="#666" strokeWidth="1.5" />
                  <path d="M2 13l4-4 3 3 3-4 4 6" stroke="#666" strokeWidth="1.3" strokeLinejoin="round" />
                  <circle cx="13" cy="7" r="1.5" fill="#666" />
                </svg>
              </button>
              {PRESET_THUMBNAILS.map((url) => (
                <button
                  key={url}
                  onClick={() => handleCoverChange(url)}
                  className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 transition-transform hover:scale-105 cursor-pointer"
                  style={coverUrl === url ? { boxShadow: "0 0 0 2.5px #60a5fa, 0 0 0 4.5px rgba(96,165,250,0.25)" } : undefined}
                >
                  <Image src={url} alt="" fill className="object-cover" unoptimized sizes="56px" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Success overlay */}
      {successId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(12px)" }}
        >
          <div
            className="flex flex-col items-center gap-4 px-14 py-12 rounded-3xl text-center"
            style={{ background: "rgba(255,255,255,0.22)", backdropFilter: "blur(32px)", boxShadow: "0 8px 48px rgba(0,0,0,0.2)" }}
          >
            <div className="text-7xl animate-bounce">🎉</div>
            <h2 className="text-2xl font-bold text-white">Event Created!</h2>
            <p className="text-white/70 text-sm">Taking you to your event page…</p>
          </div>
        </div>
      )}

      {/* Photo picker sidebar — rendered outside card, full page height */}
      <PhotoPickerSidebar
        open={pickerOpen}
        selected={coverUrl}
        onSelect={(url) => { handleCoverChange(url); setPickerOpen(false); }}
        onClose={() => setPickerOpen(false)}
      />

    </div>
  );
}
