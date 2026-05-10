"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

const TABS = ["Featured", "Gifs", "Party", "Meme", "Greek Life"] as const;
type Tab = (typeof TABS)[number];

const TAB_SEEDS: Record<Tab, number> = {
  Featured: 0,
  Gifs: 20,
  Party: 40,
  Meme: 60,
  "Greek Life": 80,
};

function getPhotos(tab: Tab, count = 9) {
  return Array.from({ length: count }, (_, i) => ({
    id: `${tab}-${i}`,
    url: `https://picsum.photos/seed/${TAB_SEEDS[tab] + i}/300/300`,
  }));
}

function TabIcon({ tab, active }: { tab: Tab; active: boolean }) {
  const color = active ? "#111" : "rgba(0,0,0,0.38)";
  switch (tab) {
    case "Featured":
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <polygon points="13,2 4,14 12,14 11,22 21,10 13,10" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill="none"/>
        </svg>
      );
    case "Gifs":
      return (
        <span style={{ color, fontSize: 11, fontWeight: 700, border: `1.5px solid ${color}`, borderRadius: 3, padding: "0px 2px", lineHeight: 1.3 }}>
          GIF
        </span>
      );
    case "Party":
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M3 22L7 13L12 18L3 22Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
          <path d="M7 13L15 5" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
          <path d="M15 5L19 4L20 8L15 5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
          <path d="M18 2L20 4M20 9L22 11M21 6H23" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      );
    case "Meme":
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.6"/>
          <circle cx="9" cy="9.5" r="1.2" fill={color}/>
          <circle cx="15" cy="9.5" r="1.2" fill={color}/>
          <path d="M8.5 15c1 1.5 5.5 1.5 7 0" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      );
    case "Greek Life":
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 4C8 4 5 7 5 10c0 1.5.5 2.5 1 3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M12 4c4 0 7 3 7 6 0 1.5-.5 2.5-1 3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M6 13c-1.5 1-3 2-3 4 0 1.5 2 2.5 4 2s3.5-2 3.5-3.5V14" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
          <path d="M18 13c1.5 1 3 2 3 4 0 1.5-2 2.5-4 2s-3.5-2-3.5-3.5V14" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
          <line x1="12" y1="4" x2="12" y2="20" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      );
  }
}

interface Props {
  open: boolean;
  selected: string | null;
  onSelect: (url: string) => void;
  onClose: () => void;
}

export default function PhotoPickerSidebar({ open, selected, onSelect, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("Featured");
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const photos = getPhotos(activeTab);
  const filtered = query ? photos.filter((_, i) => i % 3 === 0) : photos;
  const hasResults = filtered.length > 0;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-30 transition-opacity duration-300"
        style={{ opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none" }}
      />

      {/* Sidebar panel */}
      <div
        className="fixed right-0 top-0 h-full z-40 flex flex-col"
        style={{
          width: 360,
          background: "rgba(255,255,255,0.18)",
          backdropFilter: "blur(40px) saturate(1.6)",
          borderLeft: "1px solid rgba(255,255,255,0.3)",
          boxShadow: open ? "-8px 0 48px rgba(0,0,0,0.22)" : "none",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.32s cubic-bezier(0.32, 0, 0.16, 1)",
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-black/8">
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-black/8 transition-colors cursor-pointer">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 12L6 8l4-4" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <span className="font-semibold text-gray-900 text-base">Event Cover</span>
        </div>

        {/* Search */}
        <div className="px-4 py-3">
          <div
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 transition-all"
            style={{ background: focused ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.55)", boxShadow: focused ? "0 0 0 2px #3b82f6" : "none" }}
          >
            <svg className="text-gray-500 shrink-0" width="15" height="15" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              ref={inputRef}
              type="text"
              placeholder="Find an image"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none flex-1"
            />
            {(focused || query) && (
              <button
                onMouseDown={(e) => { e.preventDefault(); setQuery(""); inputRef.current?.focus(); }}
                className="text-gray-400 hover:text-gray-600 shrink-0 cursor-pointer"
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <circle cx="8" cy="8" r="7"/>
                  <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-black/10">
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setQuery(""); }}
                className="flex-1 flex flex-col items-center gap-1 py-2.5 relative cursor-pointer transition-opacity"
                style={{ color: active ? "#111" : "rgba(0,0,0,0.38)" }}
              >
                <TabIcon tab={tab} active={active} />
                <span
                  className="text-[10px] whitespace-nowrap"
                  style={{ fontWeight: active ? 700 : 500, color: active ? "#111" : "#6b7280" }}
                >
                  {tab}
                </span>
                {active && (
                  <div className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-full bg-gray-900" />
                )}
              </button>
            );
          })}
        </div>

        {/* Photo grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {hasResults ? (
            <div className="grid grid-cols-3 gap-2">
              {filtered.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => onSelect(photo.url)}
                  className="relative aspect-square rounded-xl overflow-hidden transition-transform hover:scale-[1.03] cursor-pointer"
                  style={
                    selected === photo.url
                      ? { boxShadow: "0 0 0 3px #3b82f6, 0 0 0 5px rgba(59,130,246,0.2)" }
                      : undefined
                  }
                >
                  <Image src={photo.url} alt="" fill className="object-cover" sizes="110px" unoptimized/>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-60 gap-3 text-center px-6">
              <div className="text-5xl mb-1">🔍</div>
              <p className="font-semibold text-gray-800">Try something else!</p>
              <p className="text-sm text-gray-500 leading-relaxed">
                Couldn&apos;t find what you were looking for. Try creating it with AI
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
