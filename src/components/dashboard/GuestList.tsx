"use client";

import { useMemo, useState, useTransition } from "react";
import { deleteRsvp } from "@/app/dashboard/actions";
import type { RsvpRecord } from "@/types/rsvp";
import { useConfirm } from "./ConfirmDialog";

type Filter = "all" | "attending" | "declined";

const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kuala_Lumpur" });

/** CSV field: quoted, with quotes doubled; formula-like starts neutralised for Excel. */
function csvField(v: string | number) {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function downloadCsv(rows: RsvpRecord[]) {
  const header = ["Name", "Phone", "Attending", "People", "Other guests", "Message", "Received (MYT)"];
  const lines = rows.map((r) =>
    [
      r.guest_name,
      r.phone_number,
      r.attendance_status === "attending" ? "Yes" : "No",
      r.attendee_count,
      r.accompanying_guests.join(", "),
      r.additional_message ?? "",
      dateTime.format(new Date(r.created_at)),
    ].map(csvField).join(","),
  );
  // BOM so Excel reads Burmese and Chinese names correctly.
  const blob = new Blob(["﻿" + [header.map(csvField).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: `guest-list-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

export function GuestList({ responses }: { responses: RsvpRecord[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  const stats = useMemo(() => {
    const attending = responses.filter((r) => r.attendance_status === "attending");
    return {
      households: responses.length,
      attendingHouseholds: attending.length,
      people: attending.reduce((n, r) => n + r.attendee_count, 0),
      declined: responses.length - attending.length,
    };
  }, [responses]);

  // Phone numbers that appear on more than one response (families may share a number).
  const sharedPhones = useMemo(() => {
    const seen = new Map<string, number>();
    for (const r of responses) seen.set(r.phone_number, (seen.get(r.phone_number) ?? 0) + 1);
    return new Set([...seen].filter(([, n]) => n > 1).map(([p]) => p));
  }, [responses]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return responses.filter(
      (r) =>
        (filter === "all" || r.attendance_status === filter) &&
        (!q ||
          r.guest_name.toLowerCase().includes(q) ||
          r.phone_number.includes(q.replace(/[^\d+]/g, "") || "\u0000") ||
          r.accompanying_guests.some((g) => g.toLowerCase().includes(q))),
    );
  }, [responses, filter, query]);

  async function remove(r: RsvpRecord) {
    const ok = await confirm({ title: `Remove ${r.guest_name}'s response?`, message: "This can't be undone." });
    if (!ok) return;
    setError(null);
    setRemoving(r.id);
    startTransition(async () => {
      try {
        await deleteRsvp(r.id);
      } catch {
        setError("Could not remove the response. Please try again.");
      } finally {
        setRemoving(null);
      }
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Guest list</h1>
          <p className="text-sm text-cocoa-soft">Every RSVP your guests send appears here. One response per household.</p>
        </div>
        <button type="button" onClick={() => downloadCsv(shown)} disabled={shown.length === 0} className="dash-btn dash-btn-outline">
          Download for Excel (.csv)
        </button>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Guests attending", stats.people, "people in total"],
          ["Households attending", stats.attendingHouseholds, "responses"],
          ["Can't attend", stats.declined, "responses"],
          ["Responses", stats.households, "households replied"],
        ].map(([label, value, sub]) => (
          <div key={label} className="dash-card p-4">
            <dt className="text-sm text-cocoa-soft">{label}</dt>
            <dd className="mt-1 font-display text-4xl font-semibold leading-none lining-nums tabular-nums">{value}</dd>
            <dd className="mt-1 text-xs text-cocoa-soft">{sub}</dd>
          </div>
        ))}
      </dl>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(["all", "attending", "declined"] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`dash-btn ${filter === f ? "dash-btn-primary" : "dash-btn-outline"}`}
          >
            {f === "all" ? "All" : f === "attending" ? "Attending" : "Can't attend"}
          </button>
        ))}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name or phone"
          aria-label="Search guests"
          className="dash-input ml-auto w-full sm:w-64"
        />
      </div>

      {responses.length === 0 ? (
        <div className="dash-card mt-4 p-10 text-center text-cocoa-soft">
          No responses yet. When guests RSVP on the website, they&apos;ll appear here.
        </div>
      ) : shown.length === 0 ? (
        <div className="dash-card mt-4 p-8 text-center text-cocoa-soft">No responses match.</div>
      ) : (
        <ul className="mt-4 space-y-3">
          {shown.map((r) => {
            const attending = r.attendance_status === "attending";
            return (
              <li key={r.id} className={`dash-card p-4 sm:p-5 ${removing === r.id ? "opacity-50" : ""}`}>
                <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xl font-semibold leading-tight">{r.guest_name}</p>
                    <p className="mt-0.5 text-sm text-cocoa-soft">
                      <a href={`tel:${r.phone_number}`} className="underline-offset-2 hover:underline">
                        {r.phone_number}
                      </a>
                      {sharedPhones.has(r.phone_number) && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900" title="Another response used the same phone number">
                          Same phone as another response
                        </span>
                      )}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${attending ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-stone-700"}`}>
                    {attending ? `Attending · ${r.attendee_count} ${r.attendee_count === 1 ? "person" : "people"}` : "Can't attend"}
                  </span>
                </div>
                {r.accompanying_guests.length > 0 && (
                  <p className="mt-3 text-sm">
                    <span className="text-cocoa-soft">With: </span>
                    {r.accompanying_guests.join(", ")}
                  </p>
                )}
                {r.additional_message && (
                  <blockquote className="mt-3 whitespace-pre-line rounded-xl bg-cream/80 px-3.5 py-2.5 font-display text-[17px] italic leading-snug">
                    “{r.additional_message}”
                  </blockquote>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-cocoa-soft">
                  <span>Received {dateTime.format(new Date(r.created_at))}</span>
                  <button type="button" onClick={() => remove(r)} disabled={pending} className="rounded-full px-2 py-1 hover:bg-red-50 hover:text-red-800">
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {confirmDialog}
    </div>
  );
}
