"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function displayDate(date: Date | null) {
  if (!date) return null;
  return date.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

interface Props {
  value: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  minDate?: Date | null;
  autoOpen?: boolean;
}

export default function DateTimePicker({
  value,
  onChange,
  placeholder = "Set time",
  minDate,
  autoOpen = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef   = useRef<HTMLDivElement>(null);

  // Open immediately on mount when autoOpen is requested
  useEffect(() => {
    if (autoOpen) {
      updatePos();
      setOpen(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updatePos() {
    if (!triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 8, right: window.innerWidth - r.right });
  }

  function handleTrigger() {
    if (!open) updatePos();
    setOpen((v) => !v);
  }

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      const t = e.target as Node;
      if (
        !popupRef.current?.contains(t) &&
        !triggerRef.current?.contains(t)
      ) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <>
      {/* Stable trigger — lives directly in the flex row, never touched by DatePicker */}
      <button
        ref={triggerRef}
        onClick={handleTrigger}
        className="text-sm font-medium text-gray-800 hover:text-blue-600 transition-colors cursor-pointer shrink-0"
      >
        {value
          ? displayDate(value)
          : <span className="text-blue-500">{placeholder}</span>}
      </button>

      {/* Picker portal — rendered into body so it never affects the form layout */}
      {open && typeof window !== "undefined" && createPortal(
        <div
          ref={popupRef}
          className="datepicker-popup"
          style={{
            position: "fixed",
            top: pos.top,
            right: pos.right,
            zIndex: 9999,
            borderRadius: 16,
            overflow: "hidden",
            background: "rgba(250,250,252,0.97)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.18), 0 1px 3px rgba(0,0,0,0.08)",
          }}
        >
          <DatePicker
            inline
            selected={value}
            onChange={(date: Date | null) => onChange(date)}
            showTimeSelect
            timeIntervals={15}
            minDate={minDate ?? undefined}
          />
          <div style={{ padding: "0 8px 8px" }}>
            <button
              onClick={() => setOpen(false)}
              className="w-full py-2 rounded-xl text-sm font-semibold text-white cursor-pointer transition-colors"
              style={{ background: "#3b82f6" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#2563eb")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#3b82f6")}
            >
              Confirm
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
