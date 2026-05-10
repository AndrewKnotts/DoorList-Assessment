"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import FloatingEmojis from "@/components/FloatingEmojis";
import type { Event, EventType } from "@/types/event";

const RSVP_OPTIONS = [
  { emoji: "🔥", label: "Going" },
  { emoji: "🤔", label: "Maybe" },
  { emoji: "😢", label: "Can't go" },
];

function formatDateRange(startsAt: string, endsAt: string | null) {
  const start = new Date(startsAt);
  const dayStr = start.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const startTime = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

  if (!endsAt) return { day: dayStr, time: startTime };

  const end = new Date(endsAt);
  const endDay = end.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const endTime = end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

  const sameDay = start.toDateString() === end.toDateString();
  return {
    day: sameDay ? dayStr : `${dayStr} – ${endDay}`,
    time: `${startTime} – ${endTime}`,
  };
}

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export default function EventView({ event }: { event: Event }) {
  const [rsvp, setRsvp] = useState<string | null>(null);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const dateInfo = formatDateRange(event.starts_at, event.ends_at);
  const descTruncated = event.description && event.description.length > 100;

  const handleInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard unavailable (e.g. non-HTTPS) — nothing to show
    }
  };

  return (
    <div className="min-h-screen bg-[#3a3a3a] flex items-center justify-center p-6">
      <FloatingEmojis />

      {/* Copy toast */}
      <div
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl text-sm font-semibold text-white pointer-events-none transition-all duration-300"
        style={{
          background: "rgba(30,30,30,0.88)",
          backdropFilter: "blur(16px)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
          opacity: copied ? 1 : 0,
          transform: `translateX(-50%) translateY(${copied ? "0px" : "12px"})`,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 8.5l3.5 3.5 6.5-7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Link copied to clipboard
      </div>

      {/* Background blur from cover */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        {event.cover_image_url && (
          <div
            className="absolute inset-0 scale-150"
            style={{
              backgroundImage: `url(${event.cover_image_url})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "blur(60px) saturate(1.4)",
              opacity: 0.6,
            }}
          />
        )}
        <div className="absolute inset-0 bg-white/60" />
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-5xl rounded-3xl">
        <div className="flex min-h-[520px]">
          {/* Left — Details */}
          <div className="w-1/2 p-8 flex flex-col gap-5">
            {/* Hosts */}
            <div className="flex flex-wrap items-center gap-2">
              {event.hosts.map((host) => (
                <div key={host} className="flex items-center gap-1.5">
                  <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {initials(host)}
                  </div>
                  <span className="text-sm text-gray-700">{host}</span>
                </div>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-4xl font-bold text-gray-900 leading-tight">{event.title}</h1>

            {/* Date */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-black/8 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="2" y="3" width="14" height="13" rx="2" stroke="#555" strokeWidth="1.4" />
                  <path d="M2 7h14M6 2v2M12 2v2" stroke="#555" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{dateInfo.day}</p>
                <p className="text-sm text-gray-600">{dateInfo.time}</p>
              </div>
            </div>

            {/* Location */}
            {(event.location_name || event.location_address) && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-black/8 flex items-center justify-center shrink-0">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1.5C5.515 1.5 3.5 3.515 3.5 6c0 3.375 4.5 8.5 4.5 8.5S12.5 9.375 12.5 6c0-2.485-2.015-4.5-4.5-4.5z" stroke="#555" strokeWidth="1.3" />
                    <circle cx="8" cy="6" r="1.5" stroke="#555" strokeWidth="1.3" />
                  </svg>
                </div>
                <div>
                  {event.location_name && (
                    <p className="text-sm font-semibold text-gray-800">{event.location_name}</p>
                  )}
                  {event.location_address && (
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(event.location_address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-500 hover:text-blue-700 transition-colors"
                    >
                      {event.location_address}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Map */}
            {event.location_address && (
              <div className="rounded-2xl overflow-hidden h-28 bg-white/20">
                <iframe
                  title="Event location"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  style={{ border: 0 }}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(event.location_address)}&output=embed&z=13`}
                  allowFullScreen
                />
              </div>
            )}

            {/* Description */}
            {event.description && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">About</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {expanded || !descTruncated
                    ? event.description
                    : event.description.slice(0, 100) + "…"}
                </p>
                {descTruncated && (
                  <button
                    onClick={() => setExpanded(!expanded)}
                    className="mt-1 text-xs text-gray-600 border border-gray-400/40 rounded-lg px-3 py-1 hover:bg-white/30 transition-colors"
                  >
                    {expanded ? "See Less" : "See More"}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right — Photo + Actions */}
          <div className="w-1/2 p-8 flex flex-col gap-4 items-center">
            {event.cover_image_url && (
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-xl">
                <Image
                  src={event.cover_image_url}
                  alt="Event cover"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}

            {/* RSVP + Invite */}
            <div className="flex gap-6">
              {/* RSVP */}
              <div className="relative flex flex-col items-center gap-1">
                <button
                  onClick={() => setRsvpOpen(!rsvpOpen)}
                  className="w-14 h-14 rounded-full bg-orange-400/90 hover:bg-orange-500 transition-colors flex items-center justify-center text-2xl shadow-lg"
                >
                  {rsvp ?? "🔥"}
                </button>
                <span className="text-xs text-gray-700 font-medium">RSVP</span>

                {rsvpOpen && (
                  <div className="absolute bottom-full mb-2 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl p-2 flex gap-2 z-20 border border-white/40">
                    {RSVP_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => { setRsvp(opt.emoji); setRsvpOpen(false); }}
                        title={opt.label}
                        className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl hover:bg-white/60 transition-colors"
                      >
                        <span className="text-2xl">{opt.emoji}</span>
                        <span className="text-[10px] text-gray-600 font-medium">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Invite */}
              <div className="flex flex-col items-center gap-1">
                <button
                  onClick={handleInvite}
                  className="w-14 h-14 rounded-full bg-purple-500/90 hover:bg-purple-600 transition-colors flex items-center justify-center text-white shadow-lg"
                >
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                    <path d="M11 3v11M7 7l4-4 4 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4 14v3a2 2 0 002 2h10a2 2 0 002-2v-3" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
                <span className="text-xs text-gray-700 font-medium">Invite</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
