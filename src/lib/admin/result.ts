/** Result returned by dashboard Server Actions. */
export type ActionResult<T extends object = object> = ({ ok: true } & T) | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function failure(error: string, fieldErrors?: Record<string, string>): { ok: false; error: string; fieldErrors?: Record<string, string> } {
  return { ok: false, error, fieldErrors };
}

/** Maps Postgres / PostgREST errors to messages staff can act on. */
export function describeDbError(error: { code?: string; message: string } | null | undefined): string {
  if (!error) return "Unknown error.";
  switch (error.code) {
    case "23505":
      return "This value is already used by another record (for example the slug, key or SKU).";
    case "23503":
      return "This record is linked to other records and cannot be changed or deleted this way.";
    case "23514":
      return `A validation rule was not met: ${error.message}`;
    case "42501":
      return "You do not have permission to do this.";
    case "PGRST116":
      return "The record no longer exists.";
    default:
      return error.message;
  }
}
