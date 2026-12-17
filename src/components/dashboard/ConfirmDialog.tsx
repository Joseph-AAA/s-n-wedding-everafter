"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "@/i18n/useLanguage";

interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
}

/**
 * A styled replacement for window.confirm.
 *
 *   const [confirm, confirmDialog] = useConfirm();
 *   if (!(await confirm({ title: "Delete this photo?" }))) return;
 *   …
 *   return <>{…}{confirmDialog}</>;
 */
export function useConfirm() {
  const [request, setRequest] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  function confirm(options: ConfirmOptions) {
    return new Promise<boolean>((resolve) => setRequest({ ...options, resolve }));
  }

  function close(ok: boolean) {
    request?.resolve(ok);
    setRequest(null);
  }

  const dialog = request ? <ConfirmDialog {...request} onClose={close} /> : null;
  return [confirm, dialog] as const;
}

function ConfirmDialog({ title, message, confirmLabel, onClose }: ConfirmOptions & { onClose: (ok: boolean) => void }) {
  const { t } = useLanguage();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus(); // the safe choice is focused, so Enter doesn't delete
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/40 p-4 backdrop-blur-[2px]"
      onPointerDown={(e) => e.target === e.currentTarget && onClose(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={message ? "confirm-message" : undefined}
        className="w-full max-w-sm rounded-2xl bg-ivory p-5 shadow-2xl"
      >
        <h2 id="confirm-title" className="font-display text-xl font-semibold leading-snug">
          {title}
        </h2>
        {message && (
          <p id="confirm-message" className="mt-1.5 text-sm text-cocoa-soft">
            {message}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button ref={cancelRef} type="button" onClick={() => onClose(false)} className="dash-btn dash-btn-outline">
            {t("dashboard.cancel")}
          </button>
          <button type="button" onClick={() => onClose(true)} className="dash-btn bg-red-700 text-white hover:bg-red-800">
            {confirmLabel ?? t("dashboard.remove")}
          </button>
        </div>
      </div>
    </div>
  );
}
