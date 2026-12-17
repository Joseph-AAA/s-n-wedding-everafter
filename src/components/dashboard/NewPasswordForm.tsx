"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePassword, type NewPasswordState } from "@/app/dashboard/actions";
import { useLanguage } from "@/i18n/useLanguage";

const initial: NewPasswordState = { error: null };

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  const { t } = useLanguage();

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">{t("dashboard.reset.newPassword")}</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} required className="dash-input mt-1" />
      </label>
      <label className="block">
        <span className="text-sm font-medium">{t("dashboard.reset.confirmPassword")}</span>
        <input name="confirm" type="password" autoComplete="new-password" minLength={8} required className="dash-input mt-1" />
      </label>
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {t(`dashboard.reset.errors.${state.error}`)}
          {state.error === "failed" && (
            <>
              {" "}
              <Link href="/dashboard/forgot" className="underline underline-offset-2">
                {t("dashboard.reset.send")}
              </Link>
            </>
          )}
        </p>
      )}
      <button type="submit" disabled={pending} className="dash-btn dash-btn-primary w-full">
        {pending ? t("dashboard.reset.saving") : t("dashboard.reset.save")}
      </button>
    </form>
  );
}
