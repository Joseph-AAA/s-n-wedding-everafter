"use client";

import { useMemo, useState, useTransition } from "react";
import { deleteRsvp, updateRsvp } from "@/app/dashboard/actions";
import type { RsvpRecord } from "@/types/rsvp";
import { useConfirm } from "./ConfirmDialog";
import { languageCatalog } from "@/i18n/config";
import { useLanguage } from "@/i18n/useLanguage";

type Filter = "all" | "attending" | "declined";

/** The reply being edited in place: attending or not, and how many people. */
type Draft = { id: string; attending: boolean; count: number };

/** Most people the couple can set on one reply (the database allows up to 20). */
const MAX_EDIT_COUNT = 20;

/**
 * Search by phone: numbers are stored as "016…", and the couple may type
 * "+60 16…" or "16…", so the query is tried in those forms too.
 */
function phoneMatches(stored: string, query: string) {
  const q = query.replace(/\D/g, "");
  if (q.length < 3) return false;
  const digits = stored.replace(/\D/g, "");
  const local = q.startsWith("60") ? `0${q.slice(2)}` : q;
  return digits.includes(q) || digits.includes(local) || (q.startsWith("0") && digits.includes(q.slice(1)));
}

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kuala_Lumpur" };
/** The spreadsheet stays in English, so it reads the same whoever downloads it. */
const csvDateTime = new Intl.DateTimeFormat("en-GB", DATE_OPTIONS);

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
      csvDateTime.format(new Date(r.created_at)),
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
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, confirmDialog] = useConfirm();
  const { t, locale } = useLanguage();
  const dateTime = useMemo(() => new Intl.DateTimeFormat(languageCatalog[locale].htmlLang, DATE_OPTIONS), [locale]);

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
          phoneMatches(r.phone_number, q) ||
          r.accompanying_guests.some((g) => g.toLowerCase().includes(q))),
    );
  }, [responses, filter, query]);

  async function remove(r: RsvpRecord) {
    const ok = await confirm({ title: t("dashboard.guests.removeTitle", { name: r.guest_name }), message: t("dashboard.guests.cantUndo") });
    if (!ok) return;
    setError(null);
    setRemoving(r.id);
    startTransition(async () => {
      try {
        await deleteRsvp(r.id);
      } catch {
        setError(t("dashboard.guests.removeError"));
      } finally {
        setRemoving(null);
      }
    });
  }

  function startEdit(r: RsvpRecord) {
    setError(null);
    setDraft({ id: r.id, attending: r.attendance_status === "attending", count: Math.max(1, r.attendee_count) });
  }

  function saveEdit() {
    if (!draft) return;
    setError(null);
    setSaving(true);
    startTransition(async () => {
      try {
        await updateRsvp(draft.id, draft.attending, draft.count);
        setDraft(null);
      } catch {
        setError(t("dashboard.saveError"));
      } finally {
        setSaving(false);
      }
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">{t("dashboard.guests.title")}</h1>
          <p className="text-sm text-cocoa-soft">{t("dashboard.guests.intro")}</p>
        </div>
        <button type="button" onClick={() => downloadCsv(shown)} disabled={shown.length === 0} className="dash-btn dash-btn-outline">
          {t("dashboard.guests.download")}
        </button>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          [t("dashboard.guests.attendingPeople"), stats.people, t("dashboard.guests.attendingPeopleSub")],
          [t("dashboard.guests.attendingHouseholds"), stats.attendingHouseholds, t("dashboard.guests.responsesSub")],
          [t("dashboard.guests.declined"), stats.declined, t("dashboard.guests.responsesSub")],
          [t("dashboard.guests.responses"), stats.households, t("dashboard.guests.respondedSub")],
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
            {f === "all" ? t("dashboard.all") : f === "attending" ? t("dashboard.guests.filterAttending") : t("dashboard.guests.declined")}
          </button>
        ))}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("dashboard.guests.search")}
          aria-label={t("dashboard.guests.searchLabel")}
          className="dash-input ml-auto w-full sm:w-64"
        />
      </div>

      {responses.length === 0 ? (
        <div className="dash-card mt-4 p-10 text-center text-cocoa-soft">
          {t("dashboard.guests.empty")}
        </div>
      ) : shown.length === 0 ? (
        <div className="dash-card mt-4 p-8 text-center text-cocoa-soft">{t("dashboard.guests.noMatch")}</div>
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
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900" title={t("dashboard.guests.samePhoneTitle")}>
                          {t("dashboard.guests.samePhone")}
                        </span>
                      )}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${attending ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-stone-700"}`}>
                    {attending ? t("dashboard.guests.attending", { count: r.attendee_count }) : t("dashboard.guests.declined")}
                  </span>
                </div>
                {r.accompanying_guests.length > 0 && (
                  <p className="mt-3 text-sm">
                    <span className="text-cocoa-soft">{t("dashboard.guests.with")} </span>
                    {r.accompanying_guests.join(", ")}
                  </p>
                )}
                {r.additional_message && (
                  <blockquote className="mt-3 whitespace-pre-line rounded-xl bg-cream/80 px-3.5 py-2.5 font-display text-[17px] italic leading-snug">
                    “{r.additional_message}”
                  </blockquote>
                )}
                {draft?.id === r.id && (
                  <div className="mt-4 space-y-3 rounded-xl border border-line/40 bg-white/70 p-3.5">
                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("dashboard.guests.editTitle")}>
                      {[true, false].map((yes) => (
                        <button
                          key={String(yes)}
                          type="button"
                          role="radio"
                          aria-checked={draft.attending === yes}
                          onClick={() => setDraft({ ...draft, attending: yes })}
                          className={`dash-btn ${draft.attending === yes ? "dash-btn-primary" : "dash-btn-outline"}`}
                        >
                          {yes ? t("dashboard.guests.filterAttending") : t("dashboard.guests.declined")}
                        </button>
                      ))}
                    </div>
                    {draft.attending && (
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium" id={`count-${r.id}`}>
                          {t("dashboard.guests.peopleLabel")}
                        </span>
                        <div className="flex items-center gap-1" role="group" aria-labelledby={`count-${r.id}`}>
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, count: Math.max(1, draft.count - 1) })}
                            disabled={draft.count <= 1}
                            aria-label={t("dashboard.guests.fewer")}
                            className="dash-btn dash-btn-outline h-10 w-10 p-0 text-lg"
                          >
                            −
                          </button>
                          <span aria-live="polite" className="w-10 text-center font-display text-2xl font-semibold tabular-nums">
                            {draft.count}
                          </span>
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, count: Math.min(MAX_EDIT_COUNT, draft.count + 1) })}
                            disabled={draft.count >= MAX_EDIT_COUNT}
                            aria-label={t("dashboard.guests.more")}
                            className="dash-btn dash-btn-outline h-10 w-10 p-0 text-lg"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setDraft(null)} disabled={saving} className="dash-btn dash-btn-ghost">
                        {t("dashboard.cancel")}
                      </button>
                      <button type="button" onClick={saveEdit} disabled={saving} className="dash-btn dash-btn-primary">
                        {saving ? t("dashboard.guests.saving") : t("dashboard.guests.save")}
                      </button>
                    </div>
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-cocoa-soft">
                  <span>
                    {t("dashboard.guests.received", { date: dateTime.format(new Date(r.created_at)) })}
                    {new Date(r.updated_at).getTime() - new Date(r.created_at).getTime() > 60_000 && (
                      <> · {t("dashboard.guests.updated", { date: dateTime.format(new Date(r.updated_at)) })}</>
                    )}
                  </span>
                  <span className="flex gap-1">
                    {draft?.id !== r.id && (
                      <button type="button" onClick={() => startEdit(r)} disabled={pending} className="rounded-full px-2 py-1 hover:bg-white hover:text-cocoa">
                        {t("dashboard.guests.edit")}
                      </button>
                    )}
                    <button type="button" onClick={() => remove(r)} disabled={pending} className="rounded-full px-2 py-1 hover:bg-red-50 hover:text-red-800">
                      {t("dashboard.remove")}
                    </button>
                  </span>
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
