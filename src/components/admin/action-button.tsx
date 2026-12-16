"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import type { ActionResult } from "@/lib/admin/result";

interface ActionButtonProps {
  action: () => Promise<ActionResult>;
  children: ReactNode;
  /** When set, a confirmation dialog is shown first. */
  confirm?: { title: string; body: ReactNode; confirmLabel: string; danger?: boolean };
  successMessage?: string;
  /** Navigate here after success (defaults to refreshing the page). */
  redirectTo?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** Runs a Server Action with optional confirmation, and reports the real outcome. */
export function ActionButton({ action, children, confirm, successMessage, redirectTo, variant = "outline", size = "sm", className }: ActionButtonProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = () =>
    startTransition(async () => {
      setError(null);
      const result = await action();
      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }
      dialogRef.current?.close();
      if (successMessage) toast.success(successMessage);
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    });

  return (
    <>
      <Button type="button" variant={variant} size={size} className={className} loading={pending && !confirm} onClick={() => (confirm ? dialogRef.current?.showModal() : run())}>
        {children}
      </Button>
      {confirm ? (
        <dialog ref={dialogRef} aria-labelledby="confirm-title" className="m-auto w-[min(28rem,calc(100vw-2rem))] border border-ink-900/10 bg-fibre-50 p-0 shadow-xl backdrop:bg-ink-950/50">
          <div className="p-6">
            <h2 id="confirm-title" className="text-xl">
              {confirm.title}
            </h2>
            <div className="mt-3 text-sm text-ink-700">{confirm.body}</div>
            {error ? (
              <p role="alert" className="mt-3 text-sm text-danger-700">
                {error}
              </p>
            ) : null}
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => dialogRef.current?.close()} disabled={pending} autoFocus>
                Cancel
              </Button>
              <Button type="button" variant={confirm.danger ? "danger" : "primary"} size="sm" loading={pending} onClick={run}>
                {confirm.confirmLabel}
              </Button>
            </div>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
