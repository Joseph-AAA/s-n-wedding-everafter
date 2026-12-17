"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/dashboard/actions";
import { useLanguage } from "@/i18n/useLanguage";

const initial: LoginState = { error: null };

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, initial);
  const { t } = useLanguage();
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">{t("dashboard.login.email")}</span>
        <input name="email" type="email" autoComplete="email" required className="dash-input mt-1" />
      </label>
      <label className="block">
        <span className="text-sm font-medium">{t("dashboard.login.password")}</span>
        <input name="password" type="password" autoComplete="current-password" required className="dash-input mt-1" />
      </label>
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {t(`dashboard.login.errors.${state.error}`)}
        </p>
      )}
      <button type="submit" disabled={pending} className="dash-btn dash-btn-primary w-full">
        {pending ? t("dashboard.login.signingIn") : t("dashboard.login.signIn")}
      </button>
      <p className="text-center text-sm">
        <Link href="/dashboard/forgot" className="text-gold-deep underline underline-offset-4 hover:text-cocoa">
          {t("dashboard.login.forgot")}
        </Link>
      </p>
    </form>
  );
}
