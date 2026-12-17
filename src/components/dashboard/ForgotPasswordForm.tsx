"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type ResetRequestState } from "@/app/dashboard/actions";
import { useLanguage } from "@/i18n/useLanguage";

const initial: ResetRequestState = { sent: false, error: null };

export function ForgotPasswordForm({ expired }: { expired: boolean }) {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);
  const { t } = useLanguage();

  return (
    <div className="space-y-4">
      {state.sent ? (
        <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          {t("dashboard.reset.sent")}
        </p>
      ) : (
        <form action={action} className="space-y-4">
          {expired && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
              {t("dashboard.reset.expired")}
            </p>
          )}
          <p className="text-sm text-cocoa-soft">{t("dashboard.reset.intro")}</p>
          <label className="block">
            <span className="text-sm font-medium">{t("dashboard.login.email")}</span>
            <input name="email" type="email" autoComplete="email" required className="dash-input mt-1" />
          </label>
          {state.error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
              {t(`dashboard.reset.errors.${state.error}`)}
            </p>
          )}
          <button type="submit" disabled={pending} className="dash-btn dash-btn-primary w-full">
            {pending ? t("dashboard.reset.sending") : t("dashboard.reset.send")}
          </button>
        </form>
      )}
      <p className="text-center text-sm">
        <Link href="/dashboard/login" className="text-gold-deep underline underline-offset-4 hover:text-cocoa">
          {t("dashboard.reset.back")}
        </Link>
      </p>
    </div>
  );
}
