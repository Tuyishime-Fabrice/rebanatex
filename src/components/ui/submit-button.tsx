"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import { noopSubscribe } from "@/lib/utils";
import { Button } from "./button";

/**
 * Submit button that stays disabled until the page is interactive. Forms are
 * validated and sent by JavaScript; before hydration a click (or Enter in a
 * field) would otherwise trigger a native browser submission.
 */
export function SubmitButton({ disabled, ...props }: Omit<ComponentProps<typeof Button>, "type">) {
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return <Button type="submit" disabled={!hydrated || disabled} {...props} />;
}
