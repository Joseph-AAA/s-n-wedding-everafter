"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { wedding } from "@/data/wedding";
import { rsvpService } from "@/lib/rsvp/service";
import { isValidPhone, normalisePhone, toSubmission, validateRsvp } from "@/lib/rsvp/validation";
import type { AttendanceStatus, RsvpFormErrors, RsvpFormValues, RsvpRecord } from "@/types/rsvp";
import { GoldButton } from "@/components/shared/GoldButton";
import { HeartDivider, Laurel } from "@/components/shared/Ornaments";
import {
  AlertIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  EnvelopeIcon,
  FamilyIcon,
  GuestsIcon,
  MessageIcon,
  PhoneIcon,
  SendIcon,
  UserIcon,
  XCircleIcon,
} from "@/components/shared/Icons";
import { useT } from "@/i18n/useLanguage";

const { maxAttendees, messageMaxLength, weddingId } = wedding.rsvp;

const EMPTY: RsvpFormValues = {
  guestName: "",
  phoneNumber: "",
  attendance: null,
  attendeeCount: 1,
  accompanyingGuests: [],
  message: "",
};

/** Focus order for "jump to the first problem". */
const FIELD_ORDER = ["guestName", "phoneNumber", "attendance", "attendeeCount"] as const;

/* Status colour for validation messages — deliberately theme-independent so errors read as errors on every theme. */
const ERROR_TEXT = "text-[#a1332b]";
const ERROR_BORDER = "border-[#c0483d]";

const inputBase =
  "w-full rounded-xl border bg-white/80 px-4 font-display text-[17px] text-cocoa shadow-[inset_0_1px_2px_color-mix(in_srgb,var(--ea-foreground,#6e4a3a)_8%,transparent)] transition placeholder:text-cocoa-soft/60 focus:border-gold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-gold/35";

type DuplicateState = { phone: string; status: "checking" | "none" | "possible" } | null;

/** Who a guest who has already replied should call to change their reply (the first RSVP contact). */
const contactPhone = wedding.rsvp.contacts[0]?.phone ?? "";

/** The household RSVP form, with a success view after (mock) submission. */
export function RsvpForm() {
  const reduce = useReducedMotion();
  const { t } = useT();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;

  const [values, setValues] = useState<RsvpFormValues>(EMPTY);
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [duplicate, setDuplicate] = useState<DuplicateState>(null);
  const [record, setRecord] = useState<RsvpRecord | null>(null);
  const submittingRef = useRef(false);
  const successHeading = useRef<HTMLHeadingElement>(null);

  const errors = useMemo(() => validateRsvp(values, { maxAttendees, messageMaxLength }), [values]);
  // Errors are codes; translating them at render time means switching language re-words them without resetting anything.
  const visibleError = (key: keyof RsvpFormErrors) => {
    const issue = submitAttempted || touched.has(key) ? errors[key] : undefined;
    return issue ? t(`rsvp.errors.${issue.code}`, issue.values) : undefined;
  };
  const hasErrors = Object.keys(errors).length > 0;

  const normalisedPhone = normalisePhone(values.phoneNumber);
  const showDuplicate = duplicate?.status === "possible" && duplicate.phone === normalisedPhone;

  useEffect(() => {
    if (!record) return;
    successHeading.current?.focus({ preventScroll: true });
    successHeading.current?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, [record, reduce]);

  const set = <K extends keyof RsvpFormValues>(key: K, value: RsvpFormValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const touch = (key: string) => setTouched((t) => (t.has(key) ? t : new Set(t).add(key)));

  const setAttendeeCount = (n: number) =>
    setValues((v) => {
      const guests = v.accompanyingGuests.slice(0, n - 1);
      while (guests.length < n - 1) guests.push("");
      return { ...v, attendeeCount: n, accompanyingGuests: guests };
    });

  const setGuestName = (i: number, name: string) =>
    setValues((v) => ({ ...v, accompanyingGuests: v.accompanyingGuests.map((g, j) => (j === i ? name : g)) }));

  async function checkDuplicate(phone: string) {
    setDuplicate({ phone, status: "checking" });
    try {
      const { possibleDuplicate } = await rsvpService.checkDuplicate(weddingId, phone);
      const status = possibleDuplicate ? "possible" : "none";
      setDuplicate((d) => (d?.phone === phone ? { phone, status } : d));
      return possibleDuplicate;
    } catch {
      setDuplicate(null); // a failed early check never blocks: the server checks again on submit
      return false;
    }
  }

  async function onPhoneBlur() {
    touch("phoneNumber");
    if (!isValidPhone(values.phoneNumber) || duplicate?.phone === normalisedPhone) return;
    await checkDuplicate(normalisedPhone);
  }

  function focusFirstError(errs: RsvpFormErrors) {
    const first =
      FIELD_ORDER.find((k) => errs[k]) ?? Object.keys(errs).find((k) => k.startsWith("guest-")) ?? (errs.message ? "message" : null);
    if (!first) return;
    const target = first === "attendance" ? id("attendance-attending") : id(first);
    document.getElementById(target)?.focus();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submittingRef.current) return; // guards double clicks before React re-renders
    setSubmitAttempted(true);
    setSubmitError(false);
    if (hasErrors) {
      focusFirstError(errors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      // One reply per phone number: if this one has replied, say so instead of sending.
      const replied = duplicate?.phone === normalisedPhone && duplicate.status !== "checking"
        ? duplicate.status === "possible"
        : await checkDuplicate(normalisedPhone);
      if (replied) {
        window.setTimeout(() => document.getElementById(id("duplicate"))?.focus(), 50);
        return;
      }
      const result = await rsvpService.submit(toSubmission(values, weddingId));
      if (!result.ok) {
        // Replied from another device in the meantime: the server refused it.
        setDuplicate({ phone: normalisedPhone, status: "possible" });
        window.setTimeout(() => document.getElementById(id("duplicate"))?.focus(), 50);
        return;
      }
      setRecord(result.record);
    } catch {
      setSubmitError(true);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function reset() {
    setValues(EMPTY);
    setTouched(new Set());
    setSubmitAttempted(false);
    setSubmitError(false);
    setDuplicate(null);
    setRecord(null);
    window.setTimeout(() => document.getElementById(id("guestName"))?.focus(), 50);
  }

  const attending = values.attendance === "attending";
  const fade = {
    initial: { opacity: 0, y: reduce ? 0 : 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduce ? 0 : -8 },
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <div className="relative rounded-[28px] border border-line/40 bg-gradient-to-b from-white/85 to-[var(--ea-card,#fffaf3)]/90 p-5 shadow-[0_24px_50px_-20px_color-mix(in_srgb,var(--ea-foreground,#785032)_40%,transparent)] backdrop-blur-sm sm:p-8">
      <div className="pointer-events-none absolute inset-[7px] rounded-[22px] border border-line/25" />

      <AnimatePresence mode="wait" initial={false}>
        {record ? (
          <motion.div key="success" {...fade}>
            <RsvpSuccess record={record} headingRef={successHeading} onReset={reset} />
          </motion.div>
        ) : (
          <motion.div key="form" {...fade}>
            <FormHeading />

            {/* One RSVP per household */}
            <div className="relative mt-5 flex gap-3 rounded-2xl border border-line/45 bg-gold-light/25 px-4 py-3.5">
              <FamilyIcon size={26} className="mt-0.5 shrink-0 text-gold-deep" />
              <div className="font-display leading-snug">
                <p className="text-[18px] font-semibold text-cocoa">{t("rsvp.householdNote")}</p>
                <p className="mt-0.5 text-[16px] text-cocoa-soft">
                  {t("rsvp.householdDetail")} {t("rsvp.guestCountNote")}
                </p>
              </div>
            </div>

            <form onSubmit={onSubmit} noValidate className="relative mt-6 space-y-6" aria-describedby={id("required-note")}>
              <p id={id("required-note")} className="font-display text-[15px] text-cocoa-soft">
                {t("rsvp.requiredBefore")} <span aria-hidden="true" className="text-gold-deep">*</span>
                <span className="sr-only">{t("rsvp.requiredSr")}</span> {t("rsvp.requiredAfter")}
              </p>

              <Field id={id("guestName")} label={t("rsvp.fullName")} required Icon={UserIcon} error={visibleError("guestName")}>
                {(a11y) => (
                  <input
                    {...a11y}
                    type="text"
                    name="guestName"
                    autoComplete="name"
                    placeholder={t("rsvp.fullNamePlaceholder")}
                    value={values.guestName}
                    onChange={(e) => set("guestName", e.target.value)}
                    onBlur={() => touch("guestName")}
                    className={`${inputBase} h-12 ${visibleError("guestName") ? ERROR_BORDER : "border-line/50"}`}
                  />
                )}
              </Field>

              <Field
                id={id("phoneNumber")}
                label={t("rsvp.phone")}
                required
                Icon={PhoneIcon}
                hint={t("rsvp.phoneHint")}
                error={visibleError("phoneNumber")}
                extraDescribedBy={showDuplicate ? id("duplicate") : undefined}
              >
                {(a11y) => (
                  <input
                    {...a11y}
                    type="tel"
                    name="phoneNumber"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={t("rsvp.phonePlaceholder")}
                    value={values.phoneNumber}
                    onChange={(e) => set("phoneNumber", e.target.value)}
                    onBlur={onPhoneBlur}
                    className={`${inputBase} h-12 ${visibleError("phoneNumber") || showDuplicate ? ERROR_BORDER : "border-line/50"}`}
                  />
                )}
              </Field>

              <AnimatePresence initial={false}>
                {showDuplicate && (
                  <motion.div
                    key="dup"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="-mt-3 overflow-hidden"
                  >
                    <div
                      id={id("duplicate")}
                      tabIndex={-1}
                      role="alert"
                      className={`flex gap-3 rounded-xl border-2 ${ERROR_BORDER} bg-[#fdf1ef] px-4 py-3 font-display text-[16px] leading-snug text-cocoa`}
                    >
                      <AlertIcon size={22} className={`mt-0.5 shrink-0 ${ERROR_TEXT}`} />
                      <div>
                        <p className={`font-semibold ${ERROR_TEXT}`}>{t("rsvp.duplicateTitle")}</p>
                        <p className="mt-1 text-cocoa-soft">
                          {contactPhone ? (
                            <>
                              {t("rsvp.duplicateText")}{" "}
                              <a href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`} className="whitespace-nowrap font-semibold text-cocoa underline underline-offset-2">
                                {contactPhone}
                              </a>
                            </>
                          ) : (
                            t("rsvp.duplicateTextNoContact")
                          )}
                        </p>
                        <p className="mt-1 text-cocoa-soft">{t("rsvp.duplicateShared")}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Attendance */}
              <fieldset aria-describedby={visibleError("attendance") ? id("attendance-error") : undefined}>
                <legend className="flex items-center gap-3 font-display text-[19px] font-semibold text-cocoa">
                  <CalendarIcon size={24} className="text-gold-deep" />
                  {t("rsvp.attendingQuestion")}
                  <span aria-hidden="true" className="-ml-2 text-gold-deep">*</span>
                  <span className="sr-only">{t("common.required")}</span>
                </legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <AttendanceCard
                    id={id("attendance-attending")}
                    value="attending"
                    current={values.attendance}
                    onChange={(v) => {
                      set("attendance", v);
                      touch("attendance");
                    }}
                    invalid={!!visibleError("attendance")}
                    Icon={CheckCircleIcon}
                    title={t("rsvp.yesTitle")}
                    text={t("rsvp.yesText")}
                  />
                  <AttendanceCard
                    id={id("attendance-declined")}
                    value="declined"
                    current={values.attendance}
                    onChange={(v) => {
                      set("attendance", v);
                      touch("attendance");
                    }}
                    invalid={!!visibleError("attendance")}
                    Icon={XCircleIcon}
                    title={t("rsvp.noTitle")}
                    text={t("rsvp.noText")}
                  />
                </div>
                <ErrorText id={id("attendance-error")} message={visibleError("attendance")} />
              </fieldset>

              {/* Guests — only when attending */}
              <AnimatePresence initial={false}>
                {attending && (
                  <motion.div
                    key="guests"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-5 px-0.5 pb-1">
                      <Field
                        id={id("attendeeCount")}
                        label={t("rsvp.guests")}
                        required
                        Icon={GuestsIcon}
                        hint={t("rsvp.guestsHint")}
                        error={visibleError("attendeeCount")}
                      >
                        {(a11y) => (
                          <div className="relative">
                            <select
                              {...a11y}
                              name="attendeeCount"
                              value={values.attendeeCount}
                              onChange={(e) => setAttendeeCount(Number(e.target.value))}
                              className={`${inputBase} h-12 appearance-none pr-11 ${visibleError("attendeeCount") ? ERROR_BORDER : "border-line/50"}`}
                            >
                              {Array.from({ length: maxAttendees }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={n}>
                                  {n === 1 ? t("rsvp.guestOptionSelf") : t("rsvp.guestOption", { count: n })}
                                </option>
                              ))}
                            </select>
                            <ChevronRightIcon size={20} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-cocoa-soft" />
                          </div>
                        )}
                      </Field>

                      {values.accompanyingGuests.length > 0 && (
                        <fieldset className="rounded-2xl border border-line/35 bg-white/45 px-4 pb-4 pt-3">
                          <legend className="px-1 font-display text-[17px] font-semibold text-cocoa">
                            {t("rsvp.companionsLegend")}
                          </legend>
                          <p className="font-display text-[15px] text-cocoa-soft">
                            {t("rsvp.companionsIntro", { count: values.accompanyingGuests.length })}
                          </p>
                          <div className="mt-3 space-y-3">
                            {values.accompanyingGuests.map((g, i) => {
                              const key = `guest-${i}` as const;
                              const err = visibleError(key);
                              return (
                                <div key={i}>
                                  <label htmlFor={id(key)} className="font-display text-[16px] text-cocoa">
                                    {t("rsvp.guestLabel", { n: i + 2 })} <span className="text-cocoa-soft">{t("rsvp.guestLabelSuffix")}</span>
                                    <span aria-hidden="true" className="text-gold-deep"> *</span>
                                  </label>
                                  <input
                                    id={id(key)}
                                    type="text"
                                    autoComplete="off"
                                    required
                                    aria-invalid={err ? true : undefined}
                                    aria-describedby={err ? id(`${key}-error`) : undefined}
                                    placeholder={t("rsvp.guestPlaceholder", { n: i + 2 })}
                                    value={g}
                                    onChange={(e) => setGuestName(i, e.target.value)}
                                    onBlur={() => touch(key)}
                                    className={`${inputBase} mt-1 h-11 ${err ? ERROR_BORDER : "border-line/50"}`}
                                  />
                                  <ErrorText id={id(`${key}-error`)} message={err} />
                                </div>
                              );
                            })}
                          </div>
                        </fieldset>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Field
                id={id("message")}
                label={t("rsvp.message")}
                optional
                Icon={MessageIcon}
                error={visibleError("message")}
                extraDescribedBy={id("message-count")}
              >
                {(a11y) => (
                  <div className="relative">
                    <textarea
                      {...a11y}
                      name="message"
                      rows={4}
                      maxLength={messageMaxLength}
                      placeholder={t("rsvp.messagePlaceholder")}
                      value={values.message}
                      onChange={(e) => set("message", e.target.value.slice(0, messageMaxLength))}
                      className={`${inputBase} block resize-y py-3 pb-8 ${visibleError("message") ? ERROR_BORDER : "border-line/50"}`}
                    />
                    <span
                      id={id("message-count")}
                      className={`pointer-events-none absolute bottom-2.5 right-4 font-display text-[14px] tabular-nums ${
                        values.message.length >= messageMaxLength - 20 ? "font-semibold text-gold-deep" : "text-cocoa-soft"
                      }`}
                    >
                      <span className="sr-only">{t("rsvp.charactersUsed")} </span>
                      {values.message.length} / {messageMaxLength}
                    </span>
                  </div>
                )}
              </Field>

              <div className="space-y-3 pt-1">
                {submitAttempted && hasErrors && (
                  <p role="alert" className={`flex items-center justify-center gap-2 font-display text-[16px] ${ERROR_TEXT}`}>
                    <AlertIcon size={18} /> {t("rsvp.checkFields")}
                  </p>
                )}
                {submitError && (
                  <p role="alert" className={`flex items-center justify-center gap-2 font-display text-[16px] ${ERROR_TEXT}`}>
                    <AlertIcon size={18} /> {t("rsvp.submitError")}
                  </p>
                )}
                <GoldButton type="submit" disabled={submitting} className="h-14 w-full text-[20px]">
                  {submitting ? (
                    <>
                      <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent" />
                      {t("rsvp.sending")}
                    </>
                  ) : (
                    <>
                      <SendIcon size={22} /> {showDuplicate ? t("rsvp.sendAnyway") : t("rsvp.send")}
                    </>
                  )}
                </GoldButton>
                <p aria-live="polite" className="sr-only">
                  {submitting ? t("rsvp.sendingSr") : ""}
                </p>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Pieces ──────────────────────────────────────────────────────────────── */

function FormHeading() {
  const { t } = useT();
  return (
    <div className="relative text-center">
      <EnvelopeIcon size={40} className="mx-auto text-gold" />
      <HeartDivider width={260} className="mx-auto" />
      <div className="mt-1 flex items-center justify-center gap-2 sm:gap-4">
        <Laurel size={58} className="hidden shrink-0 -rotate-12 sm:block" />
        <h2 className="font-script text-[38px] leading-tight text-cocoa sm:text-[46px]">{t("rsvp.formHeading")}</h2>
        <Laurel size={58} flip className="hidden shrink-0 rotate-12 sm:block" />
      </div>
    </div>
  );
}

interface A11yProps {
  id: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

function Field({
  id,
  label,
  Icon,
  required,
  optional,
  hint,
  error,
  extraDescribedBy,
  children,
}: {
  id: string;
  label: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  extraDescribedBy?: string;
  children: (a11y: A11yProps) => ReactNode;
}) {
  const { t } = useT();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`, extraDescribedBy].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-3 font-display text-[19px] font-semibold text-cocoa">
        <Icon size={24} className="shrink-0 text-gold-deep" />
        <span>
          {label}
          {required && (
            <>
              <span aria-hidden="true" className="text-gold-deep"> *</span>
              <span className="sr-only"> {t("common.required")}</span>
            </>
          )}
          {optional && <span className="font-normal text-cocoa-soft"> {t("common.optional")}</span>}
        </span>
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 pl-9 font-display text-[15px] leading-snug text-cocoa-soft">
          {hint}
        </p>
      )}
      <div className="mt-2 sm:pl-9">
        {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, "aria-required": required || undefined })}
      </div>
      <div className="sm:pl-9">
        <ErrorText id={`${id}-error`} message={error} />
      </div>
    </div>
  );
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={`mt-1.5 flex items-start gap-1.5 font-display text-[15px] leading-snug ${ERROR_TEXT}`}>
      <AlertIcon size={16} className="mt-0.5 shrink-0" />
      {message}
    </p>
  );
}

function AttendanceCard({
  id,
  value,
  current,
  onChange,
  invalid,
  Icon,
  title,
  text,
}: {
  id: string;
  value: AttendanceStatus;
  current: AttendanceStatus | null;
  onChange: (v: AttendanceStatus) => void;
  invalid: boolean;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  text: string;
}) {
  const selected = current === value;
  return (
    <label htmlFor={id} className="relative block cursor-pointer">
      <input
        id={id}
        type="radio"
        name="attendance"
        value={value}
        checked={selected}
        onChange={() => onChange(value)}
        required
        aria-invalid={invalid ? true : undefined}
        className="peer sr-only"
      />
      <span
        className={`flex h-full min-h-[132px] flex-col items-center justify-center rounded-2xl border-2 px-4 py-4 text-center transition-all duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-gold peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--ea-card,#fffaf3)] ${
          selected
            ? "border-gold bg-[linear-gradient(160deg,color-mix(in_srgb,var(--ea-primary-100,#f1dcae)_70%,white),color-mix(in_srgb,var(--ea-primary-200,#e8cfa0)_55%,white))] shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_55%,transparent)]"
            : `${invalid ? ERROR_BORDER : "border-line/35"} bg-white/60 hover:border-line/70 hover:bg-white/85`
        }`}
      >
        {/* radio indicator: ring → filled dot (shape, not only colour) */}
        <span
          aria-hidden="true"
          className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border-2 ${selected ? "border-gold-deep" : "border-cocoa-soft/40"}`}
        >
          {selected && <span className="h-2.5 w-2.5 rounded-full bg-gold-deep" />}
        </span>
        <Icon size={36} className={selected ? "text-gold-deep" : "text-gold"} />
        <span className="mt-2 font-display text-[20px] font-semibold leading-tight text-cocoa">{title}</span>
        <span className="mt-1 font-display text-[15.5px] leading-snug text-cocoa-soft">{text}</span>
      </span>
    </label>
  );
}

function RsvpSuccess({
  record,
  headingRef,
  onReset,
}: {
  record: RsvpRecord;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onReset: () => void;
}) {
  const { t } = useT();
  const attending = record.attendance_status === "attending";
  return (
    <div className="relative py-4 text-center">
      <CheckCircleIcon size={56} className="mx-auto text-gold-deep" />
      <HeartDivider width={260} className="mx-auto mt-2" />
      <h2 ref={headingRef} tabIndex={-1} className="mt-2 font-script text-[42px] leading-tight text-cocoa focus:outline-hidden sm:text-[50px]">
        {t("rsvp.success.title")}
      </h2>
      <p className="mx-auto mt-2 max-w-md font-display text-[19px] leading-relaxed text-cocoa">
        {attending
          ? t("rsvp.success.attending", { name: record.guest_name })
          : t("rsvp.success.declined", { name: record.guest_name })}
      </p>

      <dl className="mx-auto mt-6 max-w-md space-y-2 rounded-2xl border border-line/40 bg-white/55 px-5 py-4 text-left font-display text-[16.5px]">
        <div className="flex justify-between gap-4">
          <dt className="text-cocoa-soft">{t("rsvp.success.attendance")}</dt>
          <dd className="font-semibold text-cocoa">{attending ? t("rsvp.success.attendingValue") : t("rsvp.success.declinedValue")}</dd>
        </div>
        {attending && (
          <div className="flex justify-between gap-4">
            <dt className="text-cocoa-soft">{t("rsvp.success.guests")}</dt>
            <dd className="font-semibold text-cocoa">{record.attendee_count}</dd>
          </div>
        )}
        {record.accompanying_guests.length > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-cocoa-soft">{t("rsvp.success.with")}</dt>
            <dd className="text-right text-cocoa">{record.accompanying_guests.join(", ")}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-cocoa-soft">{t("rsvp.success.phone")}</dt>
          <dd className="text-cocoa">{record.phone_number}</dd>
        </div>
      </dl>

      {rsvpService.isMock && (
        <p className="mx-auto mt-4 flex max-w-md items-start gap-2 rounded-xl bg-gold-light/30 px-4 py-2.5 text-left font-display text-[15px] italic leading-snug text-cocoa-soft">
          <AlertIcon size={18} className="mt-0.5 shrink-0 not-italic text-gold-deep" />
          {t("rsvp.success.mockNote")}
        </p>
      )}

      <div className="mt-6">
        <GoldButton variant="outline" onClick={onReset}>
          {t("rsvp.success.another")}
        </GoldButton>
      </div>
    </div>
  );
}
